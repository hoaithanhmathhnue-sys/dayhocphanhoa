import { GoogleGenAI, ThinkingLevel, type ContentListUnion } from '@google/genai';
import type {
  AiErrorAndReviewReport,
  AiGroupSuggestion,
  AiNextExerciseProposal,
  AiProvider,
  AiStudentFeedbackSuggestion,
  DifferentiatedLesson,
  LiveAiCopilotResponse,
  SolutionPost,
  StationLevelQuestion,
  StationTier,
  Student,
} from '../types/education';
import { inferAbilityLevel } from '../utils/classroomWorkflow';
import type { LessonPlanAttachment } from '../utils/lessonPlanFileLoader';
import { apiKeyManager, type ApiErrorCategory } from './apiKeyManager';

export const DEFAULT_GEMINI_MODEL = 'gemini-3.8-flash';
export const DEFAULT_AGENT_PLATFORM_MODEL = 'gemini-2.5-flash';

export const FALLBACK_GEMINI_MODELS = [
  'gemini-3.8-flash',
  'gemini-3.7-flash',
  'gemini-3.5-flash-lite',
  'gemini-3.6-flash',
  'gemini-3.5-flash',
  'gemini-3.1-flash-lite',
  'gemini-2.5-flash',
] as const;

export const AGENT_PLATFORM_MODELS = [
  'gemini-2.5-flash',
  'gemini-2.5-flash-lite',
  'gemini-2.5-pro',
  'gemini-3.1-pro-preview',
] as const;

export const AGENT_PLATFORM_FALLBACK_MODELS = [
  'gemini-2.5-flash',
  'gemini-2.5-flash-lite',
] as const;

export type ModelFallbackEvent =
  | { type: 'switch'; label: string; from: string; to: string; reason: string }
  | { type: 'done'; label: string };

let fallbackListener: ((event: ModelFallbackEvent) => void) | null = null;

export const setModelFallbackListener = (
  listener: ((event: ModelFallbackEvent) => void) | null,
): void => {
  fallbackListener = listener;
};

const emitFallback = (event: ModelFallbackEvent): void => {
  if (fallbackListener) {
    fallbackListener(event);
  }
};

/**
 * Client factory duy nhất được phép khởi tạo GoogleGenAI SDK trong toàn bộ ứng dụng.
 */
export const createGoogleAiClient = (
  apiKey: string,
  provider: AiProvider,
): GoogleGenAI => {
  if (provider === 'agent-platform') {
    return new GoogleGenAI({ vertexai: true, apiKey });
  }
  return new GoogleGenAI({ apiKey });
};

export const getOrderedModels = (
  selectedModel?: string,
  provider: AiProvider = 'gemini',
): string[] => {
  const baseChain =
    provider === 'agent-platform'
      ? [...AGENT_PLATFORM_FALLBACK_MODELS]
      : [...FALLBACK_GEMINI_MODELS];

  const defaultModel =
    provider === 'agent-platform' ? DEFAULT_AGENT_PLATFORM_MODEL : DEFAULT_GEMINI_MODEL;

  const preferred = selectedModel?.trim() || defaultModel;
  const validPreferred =
    provider === 'agent-platform' &&
    !AGENT_PLATFORM_MODELS.includes(preferred as (typeof AGENT_PLATFORM_MODELS)[number])
      ? DEFAULT_AGENT_PLATFORM_MODEL
      : preferred;

  return [validPreferred, ...baseChain].filter(
    (model, index, arr) => Boolean(model) && arr.indexOf(model) === index,
  );
};

const extractStatusCode = (error: unknown): number | null => {
  if (error && typeof error === 'object') {
    const maybeStatus = (error as { status?: unknown; code?: unknown }).status;
    if (typeof maybeStatus === 'number') return maybeStatus;
    const maybeCode = (error as { code?: unknown }).code;
    if (typeof maybeCode === 'number') return maybeCode;
  }
  const msg = error instanceof Error ? error.message : String(error ?? '');
  const codeMatch = msg.match(/"code"\s*:\s*(\d{3})/);
  if (codeMatch) return parseInt(codeMatch[1], 10);
  return null;
};

/**
 * Phân loại lỗi chuẩn mục VII.3 của api.md:
 * Bắt buộc kiểm tra API_KEY_INVALID TRƯỚC mã 400.
 */
export const parseApiError = (error: unknown): ApiErrorCategory => {
  const status = extractStatusCode(error);
  const rawMessage =
    error instanceof Error
      ? error.message
      : typeof error === 'object' && error !== null && 'message' in error
        ? String((error as { message: unknown }).message)
        : String(error ?? '');
  const lower = rawMessage.toLowerCase();

  if (
    lower.includes('api_key_invalid') ||
    lower.includes('api key not valid') ||
    lower.includes('api key expired') ||
    lower.includes('invalid api key')
  ) {
    return 'INVALID_API_KEY';
  }

  if (status === 401 || lower.includes('unauthenticated')) {
    return 'INVALID_API_KEY';
  }

  if (
    status === 429 ||
    lower.includes('resource_exhausted') ||
    lower.includes('quota') ||
    lower.includes('rate limit')
  ) {
    if (lower.includes('per minute') || lower.includes('rate limit')) {
      return 'RATE_LIMIT';
    }
    return 'QUOTA_EXCEEDED';
  }

  if (status === 403 || lower.includes('permission_denied')) {
    return 'PERMISSION_DENIED';
  }

  if (
    status === 404 ||
    lower.includes('not_found') ||
    lower.includes('not supported for generatecontent')
  ) {
    return 'NOT_FOUND';
  }

  if (
    (status !== null && status >= 500 && status < 600) ||
    lower.includes('unavailable') ||
    lower.includes('high demand') ||
    lower.includes('overloaded') ||
    lower.includes('try again later') ||
    lower.includes('deadline_exceeded') ||
    lower.includes('bad gateway') ||
    lower.includes('internal')
  ) {
    return 'SERVER_ERROR';
  }

  if (status === 400 || lower.includes('invalid_argument')) {
    return 'INVALID_ARGUMENT';
  }

  if (
    lower.includes('failed to fetch') ||
    lower.includes('fetch failed') ||
    lower.includes('networkerror') ||
    lower.includes('econnreset') ||
    lower.includes('etimedout')
  ) {
    return 'NETWORK_ERROR';
  }

  return 'UNKNOWN';
};

export const getFriendlyErrorMessage = (
  error: unknown,
  provider: AiProvider,
): string => {
  const category = parseApiError(error);
  switch (category) {
    case 'INVALID_API_KEY':
      return 'API Key không hợp lệ hoặc đã hết hạn. Vui lòng kiểm tra lại trong phần cấu hình API Key.';
    case 'PERMISSION_DENIED':
      return provider === 'agent-platform'
        ? 'Google đã nhận API Key nhưng dự án chưa bật quyền Agent Platform API, billing hoặc quyền gọi model này.'
        : 'API Key không có quyền truy cập Gemini API. Vui lòng kiểm tra giới hạn key trong Google AI Studio.';
    case 'QUOTA_EXCEEDED':
    case 'RATE_LIMIT':
      return 'Đã hết hạn mức (quota) hoặc vượt giới hạn tốc độ gọi API. Vui lòng đợi ít phút hoặc thêm API Key dự phòng.';
    case 'SERVER_ERROR':
      return 'Máy chủ AI của Google đang tạm thời quá tải ở tất cả các model dự phòng. Thầy/cô vui lòng bấm thử lại sau vài giây nhé!';
    case 'NETWORK_ERROR':
      return 'Không thể kết nối mạng tới máy chủ AI. Vui lòng kiểm tra kết nối Internet của máy tính.';
    default:
      return 'Đã xảy ra lỗi khi xử lý phản hồi từ AI. Vui lòng thử lại.';
  }
};

const getFallbackReasonLabel = (category: ApiErrorCategory): string => {
  switch (category) {
    case 'SERVER_ERROR':
      return 'đang bận';
    case 'QUOTA_EXCEEDED':
      return 'đã hết lượt sử dụng';
    case 'RATE_LIMIT':
      return 'đang bị giới hạn tốc độ';
    case 'NOT_FOUND':
      return 'không khả dụng';
    case 'PERMISSION_DENIED':
      return 'không mở cho API key này';
    case 'INVALID_ARGUMENT':
      return 'không nhận cấu hình yêu cầu';
    default:
      return 'tạm gián đoạn';
  }
};

const isModelFallbackEligible = (
  category: ApiErrorCategory,
  provider: AiProvider,
): boolean => {
  if (
    category === 'SERVER_ERROR' ||
    category === 'NOT_FOUND' ||
    category === 'QUOTA_EXCEEDED' ||
    category === 'RATE_LIMIT' ||
    category === 'INVALID_ARGUMENT'
  ) {
    return true;
  }
  if (category === 'PERMISSION_DENIED' && provider === 'agent-platform') {
    return true;
  }
  return false;
};

export interface GenerationConfigOptions {
  provider: AiProvider;
  thinkingLevel?: ThinkingLevel;
  systemInstruction?: string;
  responseMimeType?: string;
  maxOutputTokens?: number;
}

export const getGeminiGenerationConfig = (
  model: string,
  options: GenerationConfigOptions,
): Record<string, unknown> => {
  const isGemini3 = model.startsWith('gemini-3') || model === 'gemini-flash-latest';
  const level = options.thinkingLevel ?? ThinkingLevel.MEDIUM;

  const config: Record<string, unknown> = {};
  if (options.systemInstruction) {
    config.systemInstruction = options.systemInstruction;
  }
  if (options.responseMimeType) {
    config.responseMimeType = options.responseMimeType;
  }
  if (options.maxOutputTokens) {
    config.maxOutputTokens = options.maxOutputTokens;
  }

  // Tuyệt đối không truyền temperature/topP/topK cho dòng gemini-3*
  if (!isGemini3) {
    config.temperature = 0.4;
    config.topP = 0.95;
    config.topK = 64;
  }

  // Chỉ truyền thinkingLevel cho Gemini API trên dòng 3.x
  if (options.provider === 'gemini' && isGemini3) {
    config.thinkingConfig = { thinkingLevel: level };
  }

  return config;
};

/**
 * Hàm wrapper tập trung duy nhất cho mọi yêu cầu generateContent trong toàn bộ ứng dụng.
 * Tự động fallback qua danh sách model và tự động xoay sang key dự phòng nếu hết quota.
 */
export const generateContentWithModelFallback = async ({
  label,
  contents,
  provider: explicitProvider,
  selectedModel: explicitModel,
  thinkingLevel = ThinkingLevel.MEDIUM,
  systemInstruction,
  responseMimeType,
  maxOutputTokens = 8192,
}: {
  label: string;
  contents: ContentListUnion;
  provider?: AiProvider;
  selectedModel?: string;
  thinkingLevel?: ThinkingLevel;
  systemInstruction?: string;
  responseMimeType?: string;
  maxOutputTokens?: number;
}): Promise<{ text: string; usedModel: string }> => {
  const provider = explicitProvider ?? apiKeyManager.getProvider();
  const preferredModel = explicitModel ?? apiKeyManager.getSavedModel(provider);
  const models = getOrderedModels(preferredModel, provider);

  const triedKeys = new Set<string>();
  let lastError: unknown = null;

  try {
    while (true) {
      const activeKey = apiKeyManager.getActiveKey(provider);
      if (!activeKey || triedKeys.has(activeKey)) {
        break;
      }
      triedKeys.add(activeKey);

      const ai = createGoogleAiClient(activeKey, provider);
      let keyLevelCategory: ApiErrorCategory | null = null;

      for (let i = 0; i < models.length; i++) {
        const currentModel = models[i];
        try {
          const response = await ai.models.generateContent({
            model: currentModel,
            contents,
            config: getGeminiGenerationConfig(currentModel, {
              provider,
              thinkingLevel,
              systemInstruction,
              responseMimeType,
              maxOutputTokens,
            }),
          });
          const text = response.text?.trim() ?? '';
          if (!text) {
            throw new Error('Empty response from model');
          }
          return { text, usedModel: currentModel };
        } catch (err) {
          lastError = err;
          const category = parseApiError(err);

          if (
            category === 'INVALID_API_KEY' ||
            category === 'QUOTA_EXCEEDED' ||
            category === 'RATE_LIMIT' ||
            category === 'PERMISSION_DENIED'
          ) {
            keyLevelCategory = category;
          }

          const canTryNextModel =
            i < models.length - 1 && isModelFallbackEligible(category, provider);

          if (canTryNextModel) {
            const nextModel = models[i + 1];
            emitFallback({
              type: 'switch',
              label,
              from: currentModel,
              to: nextModel,
              reason: getFallbackReasonLabel(category),
            });
            continue;
          }
          break;
        }
      }

      if (keyLevelCategory) {
        const rotation = apiKeyManager.markKeyError(activeKey, keyLevelCategory, provider);
        if (rotation.rotated && rotation.nextKey) {
          emitFallback({
            type: 'switch',
            label,
            from: 'API key hiện tại',
            to: 'API key dự phòng',
            reason: getFallbackReasonLabel(keyLevelCategory),
          });
          continue;
        }
      }
      break;
    }

    if (!apiKeyManager.getActiveKey(provider) && triedKeys.size === 0) {
      throw new Error('MISSING_API_KEY');
    }

    throw lastError ?? new Error('Không thể nhận phản hồi từ dịch vụ AI.');
  } finally {
    // BẮT BUỘC theo api.md: xóa cảnh báo vàng ngay khi kết thúc lượt gọi
    emitFallback({ type: 'done', label });
  }
};

export const validateApiKey = async (
  rawKey: string,
  provider: AiProvider,
  preferredModel?: string,
): Promise<{
  ok: boolean;
  workingModel?: string;
  errorType?: ApiErrorCategory;
  message: string;
}> => {
  const apiKey = rawKey.trim();
  const models = getOrderedModels(preferredModel, provider);
  const ai = createGoogleAiClient(apiKey, provider);
  let lastError: unknown = null;

  for (const model of models) {
    try {
      const res = await ai.models.generateContent({
        model,
        contents: 'Trả lời đúng một từ: OK',
        config: getGeminiGenerationConfig(model, {
          provider,
          thinkingLevel: ThinkingLevel.LOW,
          maxOutputTokens: 64,
        }),
      });
      if (res.text) {
        return {
          ok: true,
          workingModel: model,
          message: `Kết nối thành công với model ${model}!`,
        };
      }
    } catch (err) {
      lastError = err;
      const category = parseApiError(err);
      if (category === 'INVALID_API_KEY' || category === 'NETWORK_ERROR') {
        return {
          ok: false,
          errorType: category,
          message: getFriendlyErrorMessage(err, provider),
        };
      }
    }
  }

  return {
    ok: false,
    errorType: parseApiError(lastError),
    message: getFriendlyErrorMessage(lastError, provider),
  };
};

const cleanJsonText = (raw: string): string => {
  const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)```/i);
  return (fenced ? fenced[1] : raw).trim();
};

const SYSTEM_PEDAGOGY_TOAN5 = `Bạn là Chuyên gia Sư phạm Tiểu học môn Toán lớp 5 (bộ sách Kết nối tri thức với cuộc sống), chuyên sâu về Dạy học phân hóa trên lớp học có 1 máy tính giáo viên và Màn hình tương tác/Tivi.
Nguyên tắc bắt buộc:
1. Ba trạm học tập mang tên tích cực (không gắn nhãn yếu/kém):
   - "khoi-hanh" (Trạm Khởi hành - Cần hỗ trợ): câu hỏi trực quan, chia nhỏ từng bước, gợi ý dẫn dắt, tuyệt đối KHÔNG đưa sẵn đáp án cuối cùng trong phần gợi ý.
   - "tang-toc" (Trạm Tăng tốc - Đạt yêu cầu): tự quan sát dữ kiện, khám phá quy tắc và giải thích cách làm.
   - "but-pha" (Trạm Bứt phá - Năng lực tốt): tìm nhiều cách giải khác nhau, biểu diễn trục số/đổi đơn vị, bài toán mở thay đổi dữ kiện.
2. Cùng hướng tới MỘT yêu cầu cần đạt cốt lõi của bài học Toán lớp 5.
3. Ngôn ngữ trong sáng, gần gũi với học sinh lớp 5 Việt Nam; dùng dấu phẩy cho số thập phân (ví dụ: 2,29 km; 3,5 km).`;

/**
 * Tạo trọn bộ kịch bản dạy học phân hóa 3 Trạm mới bằng Gemini AI.
 * Hỗ trợ cả nhập yêu cầu ngắn lẫn đẩy trực tiếp file giáo án (.docx hoặc .pdf multimodal).
 */
export const generateDifferentiatedLessonAI = async (params: {
  lessonCode: string;
  title: string;
  objectivesInput: string;
  contextIdea: string;
  lessonPlanDoc?: LessonPlanAttachment | null;
}): Promise<DifferentiatedLesson> => {
  const planDoc = params.lessonPlanDoc ?? null;
  let contentMap = '';

  // Chỉ chạy bước planning nhẹ khi không đính kèm file giáo án (khi có file giáo án gửi thẳng 1 lượt multimodal để nhanh và giữ trọn ngữ cảnh)
  if (!planDoc) {
    try {
      const planRes = await generateContentWithModelFallback({
        label: 'planning-lesson',
        thinkingLevel: ThinkingLevel.LOW,
        maxOutputTokens: 2048,
        systemInstruction: SYSTEM_PEDAGOGY_TOAN5,
        contents: `Lập dàn ý ngắn gọn (tối đa 150 từ) cho tiết dạy học phân hóa Toán 5: ${params.lessonCode} - ${params.title}. Yêu cầu cần đạt: ${params.objectivesInput}. Ý tưởng tình huống: ${params.contextIdea || 'Tình huống thực tiễn Việt Nam gần gũi học sinh lớp 5'}.`,
      });
      contentMap = planRes.text;
    } catch (planErr) {
      console.warn('[Gemini] Tạm bỏ qua bước lập bản đồ nội dung để ưu tiên bước chính:', planErr);
      contentMap = '';
    }
  }

  const planSourceBlock = planDoc
    ? planDoc.fileType === 'pdf'
      ? `\nTÀI LIỆU GIÁO ÁN ĐÍNH KÈM (file PDF "${planDoc.fileName}"):
- Hãy đọc trực tiếp toàn bộ nội dung chữ, bảng, công thức toán và bài tập trong file PDF đính kèm.
- Tự trích xuất chính xác số hiệu bài (lessonCode), tên bài (title), chủ đề (topic), yêu cầu cần đạt (objectives), tình huống khởi động/khám phá (contextStory, centralQuestion, situationItems) và các bài tập trong SGK/luyện tập từ giáo án.
- Nếu người dùng có ghi thêm gợi ý bổ sung bên dưới, ưu tiên kết hợp hài hòa với giáo án gốc.\n`
      : `\nTÀI LIỆU GIÁO ÁN ĐÍNH KÈM (trích xuất từ file Word "${planDoc.fileName}"):
"""
${planDoc.extractedText || ''}
"""
- Hãy đọc kỹ toàn bộ giáo án trên để trích xuất chính xác số hiệu bài, tên bài, yêu cầu cần đạt, tình huống khám phá và từng bài tập SGK/luyện tập.\n`
    : '';

  const prompt = `Hãy thiết kế trọn bộ kịch bản dạy học phân hóa trên lớp môn Toán lớp 5 (Kết nối tri thức) ở định dạng JSON thuần túy (không thêm văn bản ngoài JSON).
${planSourceBlock}
Thông tin giáo viên cung cấp (nếu trống hoặc chung chung thì tự trích xuất chính xác từ giáo án đính kèm):
- Số hiệu bài: "${params.lessonCode || '(tự rút từ giáo án)'}"
- Tên bài học: "${params.title || '(tự rút từ giáo án)'}"
- Yêu cầu cần đạt: "${params.objectivesInput || '(tự rút từ giáo án)'}"
- Ý tưởng tình huống thực tế: "${params.contextIdea || 'Bám sát tình huống khởi động/khám phá trong giáo án hoặc chọn tình huống thực tế Việt Nam có 3 đại lượng số học để HS khám phá'}"
${contentMap ? `- Dàn ý định hướng: ${contentMap}` : ''}

YÊU CẦU ĐẶC BIỆT CHO CẤU TRÚC 3 TRẠM (Biện pháp 3 — đảm bảo 100% HS đi qua đủ 3 trạm):
- Chia hệ thống bài tập trong giáo án/SGK thành 3 trạm lần lượt: "khoi-hanh" (Trạm 1 / Bài 1 SGK), "tang-toc" (Trạm 2 / Bài 2 SGK), "but-pha" (Trạm 3 / Bài 3 SGK).
- Trong MỖI trạm, BẮT BUỘC có mảng "leveledQuestions" gồm đúng 3 câu hỏi:
  + level 1 ("Câu 1 — Bài tập SGK (bắt buộc)"): giữ đúng bài tập cốt lõi trong giáo án/SGK để 100% HS (kể cả HS yếu) chỉ cần hoàn thành là đạt chuẩn chuyển sang trạm tiếp theo.
  + level 2 ("Câu 2 — Mở rộng mức 1 (tự chọn)"): câu hỏi mở rộng bám sát Câu 1 dành cho HS làm nhanh xong trước.
  + level 3 ("Câu 3 — Mở rộng mức 2 (tự chọn)"): câu hỏi thử thách tư duy sâu, nhiều cách giải hoặc tình huống thực tế cho HS khá, giỏi.
- Gợi ý (hint & progressiveHints) tuyệt đối KHÔNG lộ đáp án cuối cùng; dùng dấu phẩy cho số thập phân (ví dụ 2,29; 0,5).

Cấu trúc JSON bắt buộc khớp chính xác schema sau:
{
  "lessonCode": "${params.lessonCode || 'Bài ...'}",
  "title": "${params.title || 'Tên bài rút từ giáo án'}",
  "topic": "Chủ đề Toán 5",
  "objectives": ["Mục tiêu 1", "Mục tiêu 2", "Mục tiêu 3"],
  "centralQuestion": "Câu hỏi lớn trung tâm chiếu trên Tivi cho cả lớp",
  "contextStory": "Lời dẫn tình huống thực tế ngắn gọn, hấp dẫn học sinh lớp 5",
  "situationItems": [
    {
      "id": "item-1",
      "title": "Tên đối tượng 1",
      "location": "Địa điểm/Mô tả ngắn",
      "valueLabel": "Ví dụ: 2,29 km",
      "numericValue": 2.29,
      "unit": "km",
      "accentColor": "teal"
    },
    {
      "id": "item-2",
      "title": "Tên đối tượng 2",
      "location": "Địa điểm/Mô tả ngắn",
      "valueLabel": "Ví dụ: 3,5 km",
      "numericValue": 3.5,
      "unit": "km",
      "accentColor": "amber"
    },
    {
      "id": "item-3",
      "title": "Tên đối tượng 3",
      "location": "Địa điểm/Mô tả ngắn",
      "valueLabel": "Ví dụ: 2,75 km",
      "numericValue": 2.75,
      "unit": "km",
      "accentColor": "indigo"
    }
  ],
  "stationTasks": {
    "khoi-hanh": {
      "station": "khoi-hanh",
      "stationName": "Trạm Khởi hành",
      "subtitle": "Bài 1 SGK — Củng cố nền tảng & trực quan",
      "corePrompt": "Nội dung bài tập 1 SGK của trạm",
      "progressiveHints": [
        "Gợi ý bước 1 (câu hỏi dẫn dắt, KHÔNG lộ đáp án)",
        "Gợi ý bước 2 (câu hỏi dẫn dắt tiếp theo, KHÔNG lộ đáp án)"
      ],
      "expectedProduct": "Sản phẩm mong đợi của nhóm",
      "teacherGuidance": "Lưu ý cho GV khi hỗ trợ nhóm này",
      "leveledQuestions": [
        {
          "id": "kh-lv1",
          "level": 1,
          "label": "Câu 1 — Bài tập SGK (bắt buộc)",
          "prompt": "Đề bài tập 1 SGK bám sát giáo án",
          "hint": "Gợi ý nhẹ không lộ đáp án",
          "expectedAnswer": "Đáp án & hướng dẫn chữa bài Câu 1",
          "peerSupportTip": "HSG hỗ trợ bạn đọc kĩ đề và hoàn thành chắc chắn Câu 1"
        },
        {
          "id": "kh-lv2",
          "level": 2,
          "label": "Câu 2 — Mở rộng mức 1 (tự chọn)",
          "prompt": "Câu mở rộng 1 cho HS làm xong sớm Câu 1",
          "hint": "Gợi ý mở rộng 1",
          "expectedAnswer": "Đáp án Câu 2",
          "peerSupportTip": "HSG gợi mở cách giải thích (không làm hộ)"
        },
        {
          "id": "kh-lv3",
          "level": 3,
          "label": "Câu 3 — Mở rộng mức 2 (tự chọn)",
          "prompt": "Câu thử thách tư duy sâu cho HS khá, giỏi",
          "hint": "Gợi ý mở rộng 2",
          "expectedAnswer": "Đáp án Câu 3",
          "peerSupportTip": "Nhóm thảo luận đối chiếu nhiều cách làm"
        }
      ]
    },
    "tang-toc": {
      "station": "tang-toc",
      "stationName": "Trạm Tăng tốc",
      "subtitle": "Bài 2 SGK — Vận dụng & giải thích quy tắc",
      "corePrompt": "Nội dung bài tập 2 SGK của trạm",
      "progressiveHints": ["Gợi ý mở 1", "Gợi ý mở 2"],
      "expectedProduct": "Sản phẩm mong đợi",
      "teacherGuidance": "Lưu ý cho GV",
      "leveledQuestions": [
        { "id": "tt-lv1", "level": 1, "label": "Câu 1 — Bài tập SGK (bắt buộc)", "prompt": "Đề bài tập 2 SGK", "hint": "Gợi ý", "expectedAnswer": "Đáp án", "peerSupportTip": "Gợi ý HSG hỗ trợ" },
        { "id": "tt-lv2", "level": 2, "label": "Câu 2 — Mở rộng mức 1 (tự chọn)", "prompt": "Câu mở rộng 1", "hint": "Gợi ý", "expectedAnswer": "Đáp án", "peerSupportTip": "Gợi ý HSG hỗ trợ" },
        { "id": "tt-lv3", "level": 3, "label": "Câu 3 — Mở rộng mức 2 (tự chọn)", "prompt": "Câu mở rộng 2", "hint": "Gợi ý", "expectedAnswer": "Đáp án", "peerSupportTip": "Gợi ý HSG hỗ trợ" }
      ]
    },
    "but-pha": {
      "station": "but-pha",
      "stationName": "Trạm Bứt phá",
      "subtitle": "Bài 3 SGK — Vận dụng thực tiễn & mở rộng",
      "corePrompt": "Nội dung bài tập 3 SGK của trạm",
      "progressiveHints": ["Gợi ý hướng tiếp cận khác 1", "Gợi ý kiểm chứng 2"],
      "expectedProduct": "Sản phẩm mong đợi",
      "teacherGuidance": "Lưu ý cho GV",
      "leveledQuestions": [
        { "id": "bp-lv1", "level": 1, "label": "Câu 1 — Bài tập SGK (bắt buộc)", "prompt": "Đề bài tập 3 SGK", "hint": "Gợi ý", "expectedAnswer": "Đáp án", "peerSupportTip": "Gợi ý HSG hỗ trợ" },
        { "id": "bp-lv2", "level": 2, "label": "Câu 2 — Mở rộng mức 1 (tự chọn)", "prompt": "Câu mở rộng 1", "hint": "Gợi ý", "expectedAnswer": "Đáp án", "peerSupportTip": "Gợi ý HSG hỗ trợ" },
        { "id": "bp-lv3", "level": 3, "label": "Câu 3 — Mở rộng mức 2 (tự chọn)", "prompt": "Câu mở rộng 2", "hint": "Gợi ý", "expectedAnswer": "Đáp án", "peerSupportTip": "Gợi ý HSG hỗ trợ" }
      ]
    }
  },
  "coreRules": [
    { "stepNumber": 1, "title": "Bước 1", "content": "Nội dung quy tắc 1", "example": "Ví dụ minh họa" },
    { "stepNumber": 2, "title": "Bước 2", "content": "Nội dung quy tắc 2", "example": "Ví dụ minh họa" }
  ],
  "initialBoardPosts": [
    {
      "id": "post-1",
      "authorName": "Nhóm đại diện Trạm Tăng tốc",
      "station": "tang-toc",
      "methodTitle": "Cách 1: ...",
      "content": "Trình bày cách giải thứ nhất",
      "stars": 3,
      "isMisconception": false
    },
    {
      "id": "post-2",
      "authorName": "Nhóm đại diện Trạm Bứt phá",
      "station": "but-pha",
      "methodTitle": "Cách 2: ...",
      "content": "Trình bày cách giải thứ hai sáng tạo",
      "stars": 4,
      "isMisconception": false
    },
    {
      "id": "post-3",
      "authorName": "Tình huống thảo luận lỗi sai",
      "station": "khoi-hanh",
      "methodTitle": "Phát hiện nhầm lẫn thường gặp",
      "content": "Mô tả 1 nhầm lẫn phổ biến của HS lớp 5 để cả lớp cùng phân tích và sửa sai",
      "stars": 2,
      "isMisconception": true
    }
  ],
  "practiceQuestions": [
    {
      "id": "q-1",
      "station": "khoi-hanh",
      "text": "Câu hỏi trắc nghiệm mức độ cơ bản cho Trạm Khởi hành",
      "type": "multiple-choice",
      "options": ["Đáp án A", "Đáp án B", "Đáp án C", "Đáp án D"],
      "correctAnswer": "Đáp án A",
      "explanation": "Giải thích chi tiết, dễ hiểu vì sao chọn đáp án đó",
      "hint": "Gợi ý nhẹ không lộ đáp án",
      "difficulty": 1
    },
    {
      "id": "q-2",
      "station": "khoi-hanh",
      "text": "Câu hỏi thứ 2 cho Trạm Khởi hành",
      "type": "multiple-choice",
      "options": ["Đáp án A", "Đáp án B", "Đáp án C", "Đáp án D"],
      "correctAnswer": "Đáp án B",
      "explanation": "Giải thích chi tiết",
      "hint": "Gợi ý nhẹ",
      "difficulty": 1
    },
    {
      "id": "q-3",
      "station": "tang-toc",
      "text": "Câu hỏi vận dụng chuẩn cho Trạm Tăng tốc",
      "type": "multiple-choice",
      "options": ["Đáp án A", "Đáp án B", "Đáp án C", "Đáp án D"],
      "correctAnswer": "Đáp án C",
      "explanation": "Giải thích chi tiết",
      "hint": "Gợi ý nhẹ",
      "difficulty": 2
    },
    {
      "id": "q-4",
      "station": "tang-toc",
      "text": "Câu hỏi thứ 2 cho Trạm Tăng tốc",
      "type": "multiple-choice",
      "options": ["Đáp án A", "Đáp án B", "Đáp án C", "Đáp án D"],
      "correctAnswer": "Đáp án A",
      "explanation": "Giải thích chi tiết",
      "hint": "Gợi ý nhẹ",
      "difficulty": 2
    },
    {
      "id": "q-5",
      "station": "but-pha",
      "text": "Câu hỏi vận dụng cao / mở rộng thực tế cho Trạm Bứt phá",
      "type": "multiple-choice",
      "options": ["Đáp án A", "Đáp án B", "Đáp án C", "Đáp án D"],
      "correctAnswer": "Đáp án D",
      "explanation": "Giải thích chi tiết",
      "hint": "Gợi ý nhẹ",
      "difficulty": 3
    },
    {
      "id": "q-6",
      "station": "but-pha",
      "text": "Câu hỏi thứ 2 cho Trạm Bứt phá",
      "type": "multiple-choice",
      "options": ["Đáp án A", "Đáp án B", "Đáp án C", "Đáp án D"],
      "correctAnswer": "Đáp án B",
      "explanation": "Giải thích chi tiết",
      "hint": "Gợi ý nhẹ",
      "difficulty": 3
    }
  ]
}`;

  const requestContents: ContentListUnion =
    planDoc?.fileType === 'pdf' && planDoc.pdfBase64
      ? [
          {
            inlineData: {
              mimeType: 'application/pdf',
              data: planDoc.pdfBase64,
            },
          },
          { text: prompt },
        ]
      : prompt;

  const result = await generateContentWithModelFallback({
    label: planDoc ? 'analyze-lesson-plan' : 'generate-lesson',
    thinkingLevel: ThinkingLevel.MEDIUM,
    maxOutputTokens: 16384,
    responseMimeType: 'application/json',
    systemInstruction: SYSTEM_PEDAGOGY_TOAN5,
    contents: requestContents,
  });

  const parsed = JSON.parse(cleanJsonText(result.text)) as Partial<DifferentiatedLesson>;
  const docImages = planDoc?.extractedImages ?? [];

  const ensureStation = (
    tier: StationTier,
    fallbackName: string,
    widget: 'place-value-table' | 'symbol-compare' | 'number-line' | 'general',
    imageIndex: number,
  ) => {
    const rawTask = parsed.stationTasks?.[tier];
    const leveled = Array.isArray(rawTask?.leveledQuestions)
      ? rawTask!.leveledQuestions
          .map((q, idx) => ({
            id: q.id || `${tier}-ai-lv-${idx + 1}`,
            level: (idx === 0 ? 1 : idx === 1 ? 2 : 3) as 1 | 2 | 3,
            label:
              q.label ||
              (idx === 0
                ? 'Câu 1 — Bài tập SGK (bắt buộc)'
                : idx === 1
                  ? 'Câu 2 — Mở rộng mức 1 (tự chọn)'
                  : 'Câu 3 — Mở rộng mức 2 (tự chọn)'),
            prompt: String(q.prompt || '').trim(),
            hint: q.hint ? String(q.hint).trim() : undefined,
            expectedAnswer: String(q.expectedAnswer || '').trim(),
            peerSupportTip: q.peerSupportTip ? String(q.peerSupportTip).trim() : undefined,
          }))
          .filter((q) => q.prompt)
      : undefined;

    const autoImg = rawTask?.sgkImageUrl || docImages[imageIndex];

    return {
      station: tier,
      stationName: rawTask?.stationName || fallbackName,
      subtitle: rawTask?.subtitle || 'Nhiệm vụ học tập phân hóa',
      corePrompt:
        rawTask?.corePrompt ||
        leveled?.[0]?.prompt ||
        'Quan sát tình huống và thực hiện yêu cầu của trạm.',
      progressiveHints:
        Array.isArray(rawTask?.progressiveHints) && rawTask.progressiveHints.length > 0
          ? rawTask.progressiveHints
          : ['Em hãy xác định các số liệu đã cho trong đề bài nhé!'],
      expectedProduct: rawTask?.expectedProduct || 'Trình bày kết quả trên bảng nhóm.',
      teacherGuidance: rawTask?.teacherGuidance || 'Quan sát và khích lệ học sinh.',
      interactiveWidget: widget,
      sgkImageUrl: autoImg,
      sgkImageCaption: autoImg
        ? rawTask?.sgkImageCaption || `Hình minh họa trích từ giáo án — ${fallbackName}`
        : undefined,
      leveledQuestions: leveled && leveled.length > 0 ? leveled : undefined,
    };
  };

  return {
    id: `ai-lesson-${Date.now()}`,
    lessonCode: parsed.lessonCode || params.lessonCode || 'Bài Toán 5',
    title: parsed.title || params.title || planDoc?.detectedMeta.title || 'Bài học phân hóa Toán 5',
    textbook: 'Toán 5 — Kết nối tri thức với cuộc sống',
    topic: parsed.topic || 'Toán lớp 5',
    objectives:
      Array.isArray(parsed.objectives) && parsed.objectives.length > 0
        ? parsed.objectives
        : params.objectivesInput.trim()
          ? [params.objectivesInput.trim()]
          : ['Thực hiện được yêu cầu cần đạt theo giáo án đã tải lên.'],
    centralQuestion:
      parsed.centralQuestion || 'Em hãy khám phá và giải quyết tình huống toán học sau!',
    contextStory: parsed.contextStory || params.contextIdea,
    situationItems: Array.isArray(parsed.situationItems) ? parsed.situationItems : [],
    stationTasks: {
      'khoi-hanh': ensureStation('khoi-hanh', 'Trạm Khởi hành', 'general', 0),
      'tang-toc': ensureStation('tang-toc', 'Trạm Tăng tốc', 'general', 1),
      'but-pha': ensureStation('but-pha', 'Trạm Bứt phá', 'general', 2),
    },
    coreRules: Array.isArray(parsed.coreRules) ? parsed.coreRules : [],
    initialBoardPosts: Array.isArray(parsed.initialBoardPosts)
      ? parsed.initialBoardPosts.map((p, idx) => ({
          id: p.id || `ai-post-${idx}`,
          authorName: p.authorName || 'Nhóm học sinh',
          station: p.station || 'tang-toc',
          methodTitle: p.methodTitle || 'Cách giải đề xuất',
          content: p.content || '',
          stars: typeof p.stars === 'number' ? p.stars : 2,
          isMisconception: Boolean(p.isMisconception),
          createdAt: 'Vừa tạo bởi AI',
        }))
      : [],
    practiceQuestions: Array.isArray(parsed.practiceQuestions) ? parsed.practiceQuestions : [],
    passingScore: 75,
    isApprovedByTeacher: false, // BẮT BUỘC GV duyệt trước khi phát nhiệm vụ!
  };
};

/**
 * Nút "AI Ứng Biến Nóng" ngay trong tiết dạy (Bước 5 của Biện pháp 3)
 */
export const generateLiveCopilotPromptAI = async (params: {
  lessonTitle: string;
  centralQuestion: string;
  scenarioType: 'misconception' | 'fast-finisher' | 'real-world';
  customSituationText: string;
}): Promise<LiveAiCopilotResponse> => {
  const prompt = `Trong tiết dạy Toán lớp 5 bài "${params.lessonTitle}" (Tình huống gốc: "${params.centralQuestion}"), giáo viên đang gặp diễn biến thực tế trên lớp như sau:
"${params.customSituationText}"

Loại hỗ trợ cần thiết: ${
    params.scenarioType === 'misconception'
      ? 'Học sinh đang gặp khó khăn/nhầm lẫn -> Hãy tạo câu hỏi gợi mở dẫn dắt để học sinh TỰ PHÁT HIỆN và sửa sai, tuyệt đối KHÔNG giải hộ hay đưa sẵn đáp án.'
      : params.scenarioType === 'fast-finisher'
        ? 'Nhóm học sinh năng lực tốt đã hoàn thành sớm -> Hãy tạo thử thách mở rộng ("Nếu thay đổi dữ kiện...", "Tìm số ở giữa...", hoặc tìm cách giải khác).'
        : 'Tạo một tình huống vận dụng thực tiễn gần gũi với học sinh lớp 5 để củng cố cuối bài.'
  }

Trả về đúng định dạng JSON sau:
{
  "title": "Tiêu đề ngắn gọn chiếu lên Tivi",
  "promptForStudents": "Câu hỏi / thử thách trực tiếp dành cho học sinh (rõ ràng, sinh động, chữ to dễ đọc)",
  "stepByStepHints": [
    "Gợi ý dẫn dắt 1 (không lộ đáp án)",
    "Gợi ý dẫn dắt 2 (không lộ đáp án)"
  ],
  "teacherNote": "Gợi ý cách giáo viên điều phối trên lớp trong 1-2 phút",
  "targetStation": "${
    params.scenarioType === 'misconception'
      ? 'khoi-hanh'
      : params.scenarioType === 'fast-finisher'
        ? 'but-pha'
        : 'all'
  }"
}`;

  const res = await generateContentWithModelFallback({
    label: 'live-copilot',
    thinkingLevel: ThinkingLevel.LOW,
    maxOutputTokens: 2048,
    responseMimeType: 'application/json',
    systemInstruction: SYSTEM_PEDAGOGY_TOAN5,
    contents: prompt,
  });

  const parsed = JSON.parse(cleanJsonText(res.text)) as Partial<LiveAiCopilotResponse>;

  return {
    id: `copilot-${Date.now()}`,
    scenarioType: params.scenarioType,
    title: parsed.title || 'Câu hỏi điều chỉnh linh hoạt',
    promptForStudents: parsed.promptForStudents || '',
    stepByStepHints: Array.isArray(parsed.stepByStepHints) ? parsed.stepByStepHints : [],
    teacherNote: parsed.teacherNote || 'Giáo viên mời đại diện học sinh nêu suy nghĩ trước khi chốt.',
    targetStation: parsed.targetStation || 'all',
    approved: false,
  };
};

/**
 * AI hỗ trợ Bước 4: Đọc các cách giải của học sinh trên Bức tường Padlet và gợi ý câu hỏi thảo luận sâu
 */
export const generateBoardDiscussionProbesAI = async (params: {
  lessonTitle: string;
  posts: SolutionPost[];
}): Promise<string[]> => {
  const summary = params.posts
    .map((p, i) => `${i + 1}. [${p.methodTitle}]: ${p.content}`)
    .join('\n');

  const prompt = `Dưới đây là các cách giải và ý kiến của học sinh lớp 5 trên Bức tường đa cách giải trong bài "${params.lessonTitle}":
${summary}

Hãy đóng vai trợ lý sư phạm gợi ý cho Giáo viên đúng 3 câu hỏi thảo luận ngắn gọn, sắc sảo để hỏi cả lớp nhằm:
1) Giúp học sinh đối chiếu ưu điểm/hạn chế giữa các cách làm;
2) Giúp học sinh nhận diện và tránh lỗi nhầm lẫn;
3) Khái quát hóa thành quy tắc bài học.
Trả về JSON dạng mảng 3 chuỗi: ["Câu hỏi 1...", "Câu hỏi 2...", "Câu hỏi 3..."]`;

  const res = await generateContentWithModelFallback({
    label: 'board-discussion',
    thinkingLevel: ThinkingLevel.LOW,
    maxOutputTokens: 1536,
    responseMimeType: 'application/json',
    systemInstruction: SYSTEM_PEDAGOGY_TOAN5,
    contents: prompt,
  });

  const parsed = JSON.parse(cleanJsonText(res.text));
  return Array.isArray(parsed) ? parsed.map(String) : [];
};

/**
 * Giao bài online: AI tạo câu trắc nghiệm cho một trạm. Kết quả CHỈ là đề xuất — giáo viên phải duyệt/sửa trước khi giao.
 */
export const generateStationQuestionsAI = async (params: {
  lessonTitle: string;
  objectives: string[];
  stationName: string;
  stationFocus: string;
  count: number;
}): Promise<{ text: string; options: string[]; correct: string; explanation: string }[]> => {
  const prompt = `Soạn ${params.count} câu hỏi trắc nghiệm (4 phương án, đúng 1 đáp án) để học sinh lớp 5 tự làm ở nhà, bài "${params.lessonTitle}" (Toán 5 — Kết nối tri thức với cuộc sống).
Yêu cầu cần đạt: ${params.objectives.join('; ') || '(theo bài học)'}.
Mức độ dành cho ${params.stationName}: ${params.stationFocus}.
Quy tắc bắt buộc:
- Chỉ dùng kiến thức trong chương trình lớp 5 đến bài này; số thập phân viết bằng dấu phẩy (ví dụ 2,75).
- Tự kiểm tra lại phép tính; đáp án đúng phải trùng nguyên văn với một phương án.
- Lời giải thích ngắn gọn, dễ hiểu với học sinh lớp 5.
Trả về JSON là một mảng: [{"text": "...", "options": ["...","...","...","..."], "correct": "...", "explanation": "..."}]`;

  const res = await generateContentWithModelFallback({
    label: 'online-station-questions',
    thinkingLevel: ThinkingLevel.MEDIUM,
    maxOutputTokens: 4096,
    responseMimeType: 'application/json',
    systemInstruction: SYSTEM_PEDAGOGY_TOAN5,
    contents: prompt,
  });

  const parsed = JSON.parse(cleanJsonText(res.text));
  if (!Array.isArray(parsed)) return [];
  return parsed
    .map((q: Record<string, unknown>) => ({
      text: String(q.text ?? '').trim(),
      options: Array.isArray(q.options) ? q.options.map((o) => String(o).trim()) : [],
      correct: String(q.correct ?? '').trim(),
      explanation: String(q.explanation ?? '').trim(),
    }))
    .filter((q) => q.text && q.options.length >= 2 && q.options.includes(q.correct));
};

// ============================================================================
// 6 NĂNG LỰC AI SƯ PHẠM CỐT LÕI (Biện pháp 3 kết nối Biện pháp 1, 2, 4, 5)
// Nguyên tắc: Ẩn danh dữ liệu HS (HS01, HS02...) trước khi gửi AI; GV thẩm định & quyết định.
// ============================================================================

/**
 * AI 1: Tự tạo bộ 3 câu hỏi phân hóa cho 1 Trạm (Câu 1: SGK/Cơ bản, Câu 2: Mở rộng 1, Câu 3: Mở rộng 2)
 * HOẶC tạo bộ câu trắc nghiệm theo yêu cầu tự do của giáo viên.
 */
export const generateLeveledStationQuestionsAI = async (params: {
  lessonTitle: string;
  stationName: string;
  customRequirement: string;
}): Promise<StationLevelQuestion[]> => {
  const prompt = `Hãy soạn đúng 3 câu hỏi phân hóa theo 3 mức độ trong cùng "${params.stationName}" của bài "${params.lessonTitle}" (Toán 5 — Kết nối tri thức với cuộc sống).
Yêu cầu cụ thể của giáo viên: "${params.customRequirement}"

Cấu trúc bắt buộc cho 3 câu hỏi:
- Câu 1 (level 1): Bài tập cơ bản / bám sát SGK (học sinh trung bình làm được).
- Câu 2 (level 2): Câu mở rộng mức 1 (rèn suy luận, phát hiện mối liên hệ hoặc so sánh).
- Câu 3 (level 3): Câu mở rộng mức 2 (vận dụng cao, phát hiện lỗi sai hoặc giải thích bản chất — HS giỏi giải đáp & hỗ trợ bạn trong nhóm).

Quy tắc:
- Số thập phân viết bằng dấu phẩy (ví dụ 2,75). Kiểm tra thật kĩ đáp án toán học.
- Phần "hint" KHÔNG được lộ đáp án cuối.
- Phần "peerSupportTip" gợi ý ngắn gọn cách học sinh giỏi trong nhóm hướng dẫn bạn tự hiểu.

Trả về JSON là mảng đúng 3 đối tượng:
[
  {
    "level": 1,
    "label": "Câu 1 — Bài tập SGK / Cơ bản",
    "prompt": "...",
    "hint": "...",
    "expectedAnswer": "...",
    "peerSupportTip": "..."
  },
  {
    "level": 2,
    "label": "Câu 2 — Mở rộng mức 1",
    "prompt": "...",
    "hint": "...",
    "expectedAnswer": "...",
    "peerSupportTip": "..."
  },
  {
    "level": 3,
    "label": "Câu 3 — Mở rộng mức 2",
    "prompt": "...",
    "hint": "...",
    "expectedAnswer": "...",
    "peerSupportTip": "..."
  }
]`;

  const res = await generateContentWithModelFallback({
    label: 'ai-leveled-station-questions',
    thinkingLevel: ThinkingLevel.MEDIUM,
    maxOutputTokens: 4096,
    responseMimeType: 'application/json',
    systemInstruction: SYSTEM_PEDAGOGY_TOAN5,
    contents: prompt,
  });

  const parsed = JSON.parse(cleanJsonText(res.text));
  if (!Array.isArray(parsed)) return [];
  return parsed
    .slice(0, 3)
    .map((q: Record<string, unknown>, idx: number) => ({
      id: `ai-lv-${Date.now()}-${idx + 1}`,
      level: ((idx === 0 ? 1 : idx === 1 ? 2 : 3) as 1 | 2 | 3),
      label:
        String(q.label ?? '').trim() ||
        (idx === 0 ? 'Câu 1 — Bài tập SGK' : idx === 1 ? 'Câu 2 — Mở rộng mức 1' : 'Câu 3 — Mở rộng mức 2'),
      prompt: String(q.prompt ?? '').trim(),
      hint: String(q.hint ?? '').trim() || undefined,
      expectedAnswer: String(q.expectedAnswer ?? '').trim(),
      peerSupportTip: String(q.peerSupportTip ?? '').trim() || undefined,
    }))
    .filter((q) => q.prompt.length > 0);
};

/**
 * AI 1 (chuyên biệt cho mô hình 100% HS qua tất cả các trạm):
 * Từ Câu 1 (bài tập SGK bắt buộc) mà giáo viên nhập/dán vào 1 trạm,
 * AI tự đề xuất Câu 2 (mở rộng mức 1) và Câu 3 (mở rộng mức 2) cho HS khá, giỏi làm nhanh xong trước.
 */
export const generateExtensionsFromCoreQuestionAI = async (params: {
  lessonTitle: string;
  stationName: string;
  coreQuestionText: string;
}): Promise<StationLevelQuestion[]> => {
  const prompt = `Bạn đang hỗ trợ giáo viên Toán lớp 5 (bộ Kết nối tri thức với cuộc sống) thiết kế câu hỏi mở rộng cho "${params.stationName}" của bài "${params.lessonTitle}".

Trong trạm này, 100% học sinh đều làm Câu 1 (bài tập SGK — bắt buộc):
"""
${params.coreQuestionText}
"""
Học sinh yếu/trung bình chỉ cần hoàn thành Câu 1 là đủ điều kiện chuyển sang trạm tiếp theo.

Hãy tạo ĐÚNG 2 câu hỏi mở rộng tự chọn bám sát nội dung và số liệu của Câu 1 để học sinh khá, giỏi làm xong sớm có cơ hội tư duy thêm:
- Câu 2 (level = 2): Mở rộng mức 1 (tự chọn) — yêu cầu giải thích bản chất, đảo chiều câu hỏi hoặc nhận xét quy luật từ Câu 1.
- Câu 3 (level = 3): Mở rộng mức 2 (tự chọn) — bài toán phát hiện lỗi sai thường gặp, thay đổi dữ kiện hoặc vận dụng thực tiễn nâng cao.

Quy tắc bắt buộc:
- Chỉ dùng kiến thức Toán lớp 5, viết số thập phân bằng dấu phẩy (ví dụ 2,75).
- Kiểm tra kĩ tính chính xác toán học của đáp án.
- Không tự ý viết hoa đầu mỗi từ giữa câu.

Trả về JSON dạng mảng đúng 2 phần tử:
[
  {"level":2,"label":"Câu 2 — Mở rộng mức 1 (tự chọn)","prompt":"...","hint":"...","expectedAnswer":"...","peerSupportTip":"..."},
  {"level":3,"label":"Câu 3 — Mở rộng mức 2 (tự chọn)","prompt":"...","hint":"...","expectedAnswer":"...","peerSupportTip":"..."}
]`;

  const res = await generateContentWithModelFallback({
    label: 'ai-extensions-from-core',
    thinkingLevel: ThinkingLevel.MEDIUM,
    maxOutputTokens: 3072,
    responseMimeType: 'application/json',
    systemInstruction: SYSTEM_PEDAGOGY_TOAN5,
    contents: prompt,
  });

  const parsed = JSON.parse(cleanJsonText(res.text));
  if (!Array.isArray(parsed)) return [];
  return parsed
    .slice(0, 2)
    .map((q: Record<string, unknown>, idx: number) => ({
      id: `ai-ext-${Date.now()}-${idx + 2}`,
      level: (idx === 0 ? 2 : 3) as 2 | 3,
      label:
        idx === 0 ? 'Câu 2 — Mở rộng mức 1 (tự chọn)' : 'Câu 3 — Mở rộng mức 2 (tự chọn)',
      prompt: String(q.prompt ?? '').trim(),
      hint: String(q.hint ?? '').trim() || undefined,
      expectedAnswer: String(q.expectedAnswer ?? '').trim(),
      peerSupportTip: String(q.peerSupportTip ?? '').trim() || undefined,
    }))
    .filter((q) => q.prompt.length > 0);
};

export const generateCustomMcqAI = async (params: {
  lessonTitle: string;
  customRequirement: string;
  station: StationTier;
  count: number;
}): Promise<{ text: string; options: string[]; correct: string; explanation: string; hint?: string }[]> => {
  const stationLabel =
    params.station === 'khoi-hanh'
      ? 'Trạm Khởi hành (Cơ bản)'
      : params.station === 'tang-toc'
        ? 'Trạm Tăng tốc (Vận dụng)'
        : 'Trạm Bứt phá (Mở rộng / Tư duy cao)';

  const prompt = `Soạn ${params.count} câu hỏi trắc nghiệm (4 phương án A, B, C, D; đúng 1 đáp án) cho học sinh lớp 5 (Toán 5 — Kết nối tri thức với cuộc sống), bài "${params.lessonTitle}", mức độ ${stationLabel}.
Yêu cầu riêng của giáo viên: "${params.customRequirement}"

Quy tắc bắt buộc:
- Chỉ dùng kiến thức Toán lớp 5; số thập phân dùng dấu phẩy (ví dụ 3,05).
- Tự tính lại 2 lần để đáp án đúng 100% và trùng nguyên văn với 1 trong 4 phương án.
- Mỗi câu có "hint" (gợi ý không lộ đáp án) và "explanation" (lời giải thích dễ hiểu cho HS lớp 5).

Trả về JSON dạng mảng:
[{"text":"...","options":["...","...","...","..."],"correct":"...","hint":"...","explanation":"..."}]`;

  const res = await generateContentWithModelFallback({
    label: 'ai-custom-mcq',
    thinkingLevel: ThinkingLevel.MEDIUM,
    maxOutputTokens: 4096,
    responseMimeType: 'application/json',
    systemInstruction: SYSTEM_PEDAGOGY_TOAN5,
    contents: prompt,
  });

  const parsed = JSON.parse(cleanJsonText(res.text));
  if (!Array.isArray(parsed)) return [];
  return parsed
    .map((q: Record<string, unknown>) => ({
      text: String(q.text ?? '').trim(),
      options: Array.isArray(q.options) ? q.options.map((o) => String(o).trim()) : [],
      correct: String(q.correct ?? '').trim(),
      hint: String(q.hint ?? '').trim() || undefined,
      explanation: String(q.explanation ?? '').trim(),
    }))
    .filter((q) => q.text && q.options.length >= 2 && q.options.includes(q.correct));
};

/**
 * AI 2: Phân tích dữ liệu học tập (đã ẩn danh HS01, HS02...) và đề xuất nhóm học sinh linh hoạt:
 * - Chế độ "mixed-groups": chia nhóm hỗn hợp cân bằng Giỏi – Khá – TB, chỉ định HSG làm Trưởng nhóm hỗ trợ.
 * - Chế độ "three-stations": phân 3 Trạm theo nhu cầu học tập (không chỉ theo điểm số).
 */
export const analyzeAndSuggestGroupsAI = async (params: {
  lessonTitle: string;
  mode: 'mixed-groups' | 'three-stations';
  groupCount: number;
  students: Student[];
  extraAssessmentText?: string;
}): Promise<AiGroupSuggestion> => {
  // Bắt buộc ẩn danh họ tên HS thành mã HS01, HS02... trước khi gửi lên dịch vụ AI!
  const codeToStudent = new Map<string, Student>();
  const anonymizedRows = params.students.map((s, idx) => {
    const code = `HS${String(idx + 1).padStart(2, '0')}`;
    codeToStudent.set(code, s);
    return {
      code,
      mucHienTai: inferAbilityLevel(s),
      tramHienTai: s.station,
      trangThai: s.status,
      sao: s.stars,
      xp: s.xp,
      soLanMoGoiY: s.hintsUsed,
      soBaiHoanThanh: s.completedExercises,
      ghiChu: s.recentNote || '',
    };
  });

  const prompt = `Bạn là trợ lý phân tích dữ liệu dạy học phân hóa môn Toán lớp 5 (Biện pháp 1 & 3).
Bài học chuẩn bị dạy: "${params.lessonTitle}".
Chế độ chia nhóm yêu cầu: ${
    params.mode === 'mixed-groups'
      ? `CHIA ${params.groupCount} NHÓM HỖN HỢP ("Nhóm 1" đến "Nhóm ${params.groupCount}") sao cho MỖI NHÓM ĐỀU CÓ ĐỦ học sinh Giỏi – Khá – Trung bình, và chọn đúng 1 học sinh có năng lực tốt nhất trong mỗi nhóm làm Người hỗ trợ bạn (isPeerMentor = true).`
      : `PHÂN 3 TRẠM THEO NHU CẦU HỌC TẬP ("khoi-hanh", "tang-toc", "but-pha") chuyển từ phân theo điểm số sang phân theo nhu cầu hỗ trợ thực tế, đồng thời vẫn gán "recommendedGroup" cân bằng từ "Nhóm 1" đến "Nhóm ${params.groupCount}".`
  }

Dữ liệu lớp đã được mã hóa ẩn danh (KHÔNG chứa tên thật):
${JSON.stringify(anonymizedRows)}
${params.extraAssessmentText?.trim() ? `\nGhi chú đánh giá bổ sung của giáo viên:\n${params.extraAssessmentText.trim()}` : ''}

Nguyên tắc sư phạm:
- Không dùng từ ngữ gắn nhãn tiêu cực ("kém", "dốt", "không có khả năng"); chỉ nêu biểu hiện quan sát được và nhu cầu hỗ trợ cụ thể.
- PHẢI trả đủ tất cả ${anonymizedRows.length} mã học sinh từ HS01 đến HS${String(anonymizedRows.length).padStart(2, '0')}.

Trả về đúng định dạng JSON sau:
{
  "summary": "Tóm tắt bức tranh nhu cầu học tập của lớp trong 2-3 câu",
  "rationale": "Giải thích tiêu chí sư phạm AI dùng để phân nhóm/trạm",
  "assignments": [
    {
      "studentCode": "HS01",
      "recommendedStation": "khoi-hanh" | "tang-toc" | "but-pha",
      "recommendedGroup": "Nhóm 1",
      "isPeerMentor": false,
      "learningNeed": "Nhu cầu hỗ trợ ngắn gọn (tối đa 18 từ)"
    }
  ]
}`;

  const res = await generateContentWithModelFallback({
    label: 'ai-group-suggestion',
    thinkingLevel: ThinkingLevel.MEDIUM,
    maxOutputTokens: 8192,
    responseMimeType: 'application/json',
    systemInstruction: SYSTEM_PEDAGOGY_TOAN5,
    contents: prompt,
  });

  const parsed = JSON.parse(cleanJsonText(res.text)) as {
    summary?: string;
    rationale?: string;
    assignments?: {
      studentCode?: string;
      recommendedStation?: StationTier;
      recommendedGroup?: string;
      isPeerMentor?: boolean;
      learningNeed?: string;
    }[];
  };

  const validStations: StationTier[] = ['khoi-hanh', 'tang-toc', 'but-pha'];
  const assignments: AiGroupSuggestion['assignments'] = [];
  const seen = new Set<string>();

  for (const row of parsed.assignments ?? []) {
    const code = String(row.studentCode ?? '').toUpperCase().trim();
    const st = codeToStudent.get(code);
    if (!st || seen.has(code)) continue;
    seen.add(code);
    assignments.push({
      studentCode: code,
      studentId: st.id,
      studentName: st.name,
      recommendedStation: validStations.includes(row.recommendedStation as StationTier)
        ? (row.recommendedStation as StationTier)
        : st.station,
      recommendedGroup: String(row.recommendedGroup ?? '').trim() || st.mixedGroup || 'Nhóm 1',
      isPeerMentor: Boolean(row.isPeerMentor),
      learningNeed: String(row.learningNeed ?? '').trim() || 'Củng cố kiến thức trọng tâm bài học.',
    });
  }

  // Bảo đảm không sót học sinh nào nếu AI bỏ quên 1 mã
  let fallbackIdx = 0;
  codeToStudent.forEach((st, code) => {
    if (!seen.has(code)) {
      assignments.push({
        studentCode: code,
        studentId: st.id,
        studentName: st.name,
        recommendedStation: st.station,
        recommendedGroup: st.mixedGroup || `Nhóm ${(fallbackIdx % params.groupCount) + 1}`,
        isPeerMentor: Boolean(st.isPeerMentor),
        learningNeed: 'Duy trì nhóm hiện tại để giáo viên theo dõi thêm.',
      });
      fallbackIdx += 1;
    }
  });

  return {
    mode: params.mode,
    summary: parsed.summary?.trim() || 'Đã phân tích dữ liệu học tập và đề xuất cơ cấu nhóm linh hoạt.',
    rationale:
      parsed.rationale?.trim() ||
      'Kết hợp mức độ hoàn thành, số lần cần gợi ý và cân bằng Giỏi – Khá – TB trong mỗi nhóm.',
    assignments,
  };
};

/**
 * AI 3 & AI 4: Phân tích câu trả lời (của các nhóm trên lớp hoặc bài nộp BTVN cả lớp),
 * nhận diện các cụm lỗi sai phổ biến (AI 3) và đề xuất nội dung cần ôn tập trọng tâm (AI 4).
 */
export const analyzeAnswersAndReviewNeedsAI = async (params: {
  contextTitle: string;
  lessonTitle: string;
  items: {
    code: string; // Mã ẩn danh: HS01, HS02 hoặc Nhom1, Nhom2
    realLabel: string; // Tên thật chỉ dùng để khôi phục cục bộ trên máy GV
    station: StationTier;
    scorePercent?: number;
    wrongDetails: string[];
    essaySnippets?: string[];
  }[];
}): Promise<AiErrorAndReviewReport> => {
  const codeToLabel = new Map<string, string>();
  const safeItems = params.items.map((it) => {
    codeToLabel.set(it.code, it.realLabel);
    return {
      code: it.code,
      station: it.station,
      scorePercent: it.scorePercent,
      wrongDetails: it.wrongDetails,
      essaySnippets: it.essaySnippets ?? [],
    };
  });

  const prompt = `Bạn là chuyên gia phân tích kết quả đánh giá môn Toán lớp 5 (Biện pháp 3 & 4).
Bối cảnh đánh giá: "${params.contextTitle}" — Bài học: "${params.lessonTitle}".

Dưới đây là dữ liệu câu trả lời và lỗi sai đã mã hóa ẩn danh:
${JSON.stringify(safeItems)}

Hãy thực hiện 2 nhiệm vụ cốt lõi:
1. PHÂN TÍCH CÂU TRẢ LỜI & NHẬN DIỆN LỖI SAI (AI 3): Gom các câu làm sai/nhầm lẫn thành 2–4 cụm lỗi sai phổ biến nhất (ví dụ: bỏ sót chữ số 0 giữ chỗ ở phần thập phân, nhầm mối quan hệ đơn vị đo, nhầm chữ số với giá trị chữ số...). Nêu rõ mã (code) các HS/Nhóm mắc lỗi, bằng chứng từ câu trả lời và nguyên nhân nhận thức. KHÔNG tự suy đoán khi dữ liệu không đủ căn cứ.
2. ĐỀ XUẤT NỘI DUNG CẦN ÔN TẬP (AI 4): Từ các lỗ hổng trên, đề xuất 2–4 nội dung cần ôn tập/chốt lại (mức ưu tiên "cao" | "trung-binh" | "mo-rong"), đối tượng cần ôn và hoạt động gợi ý cụ thể cho giáo viên.

Trả về JSON đúng cấu trúc:
{
  "summary": "Nhận định tổng quan ngắn gọn về kết quả của lớp/các nhóm (2-3 câu)",
  "errorClusters": [
    {
      "errorType": "Tên dạng lỗi sai cụ thể",
      "affectedCount": 3,
      "affectedCodes": ["HS01", "HS04"],
      "evidence": "Dẫn chứng cụ thể từ câu trả lời sai",
      "rootCause": "Nguyên nhân hiểu nhầm toán học"
    }
  ],
  "reviewTopics": [
    {
      "topic": "Nội dung kiến thức cần ôn tập",
      "priority": "cao" | "trung-binh" | "mo-rong",
      "targetGroup": "Nhóm/Trạm mục tiêu",
      "suggestedAction": "Cách giáo viên tổ chức ôn tập ngắn gọn (3-5 phút)"
    }
  ],
  "stationAdjustments": ["Gợi ý điều chỉnh nhóm/trạm linh hoạt 1", "Gợi ý 2"],
  "teacherNote": "Lưu ý sư phạm ngắn gọn để giáo viên kiểm chứng bằng bài làm thực tế"
}`;

  const res = await generateContentWithModelFallback({
    label: 'ai-error-review-analysis',
    thinkingLevel: ThinkingLevel.MEDIUM,
    maxOutputTokens: 6144,
    responseMimeType: 'application/json',
    systemInstruction: SYSTEM_PEDAGOGY_TOAN5,
    contents: prompt,
  });

  const parsed = JSON.parse(cleanJsonText(res.text)) as {
    summary?: string;
    errorClusters?: {
      errorType?: string;
      affectedCount?: number;
      affectedCodes?: string[];
      evidence?: string;
      rootCause?: string;
    }[];
    reviewTopics?: {
      topic?: string;
      priority?: 'cao' | 'trung-binh' | 'mo-rong';
      targetGroup?: string;
      suggestedAction?: string;
    }[];
    stationAdjustments?: string[];
    teacherNote?: string;
  };

  return {
    summary: parsed.summary?.trim() || 'Đã phân tích dữ liệu câu trả lời của lớp.',
    errorClusters: (parsed.errorClusters ?? []).map((c) => {
      const codes = Array.isArray(c.affectedCodes) ? c.affectedCodes.map(String) : [];
      return {
        errorType: String(c.errorType ?? 'Lỗi cần lưu ý').trim(),
        affectedCount: typeof c.affectedCount === 'number' ? c.affectedCount : codes.length,
        affectedLabels: codes.map((cd) => codeToLabel.get(cd) ?? cd),
        evidence: String(c.evidence ?? '').trim(),
        rootCause: String(c.rootCause ?? '').trim(),
      };
    }),
    reviewTopics: (parsed.reviewTopics ?? []).map((t) => ({
      topic: String(t.topic ?? '').trim(),
      priority: t.priority === 'cao' || t.priority === 'mo-rong' ? t.priority : 'trung-binh',
      targetGroup: String(t.targetGroup ?? 'Cả lớp').trim(),
      suggestedAction: String(t.suggestedAction ?? '').trim(),
    })),
    stationAdjustments: Array.isArray(parsed.stationAdjustments)
      ? parsed.stationAdjustments.map((s) => String(s).trim()).filter(Boolean)
      : [],
    teacherNote:
      parsed.teacherNote?.trim() ||
      'Giáo viên đối chiếu lại bài làm trực tiếp của học sinh trước khi chốt điều chỉnh.',
  };
};

/**
 * AI 5: Đề xuất lời giải thích & phản hồi cá nhân hóa phù hợp với đúng lỗi sai,
 * kết quả tự chấm trắc nghiệm và điểm tự luận giáo viên vừa chấm cho từng học sinh / nhóm.
 */
export const generatePersonalizedFeedbackAI = async (params: {
  lessonTitle: string;
  studentCode: string; // Mã ẩn danh (HS01 hoặc Nhóm 1)
  realLabel: string; // Chỉ gắn lại sau khi nhận phản hồi trên máy GV
  station: StationTier;
  scorePercent?: number;
  mcqSummary?: string;
  essayTotalSummary?: string;
  teacherQuickNote?: string;
  wrongQuestions: { question: string; chosen: string; correct: string }[];
  essayAnswers?: {
    prompt: string;
    answer: string;
    teacherScore?: number;
    maxScore?: number;
  }[];
}): Promise<AiStudentFeedbackSuggestion> => {
  const mcqLine =
    params.mcqSummary ||
    (params.scorePercent !== undefined
      ? `Tỉ lệ trắc nghiệm tự chấm: ${params.scorePercent}%`
      : 'Chưa có điểm trắc nghiệm');

  const prompt = `Bạn là giáo viên Toán lớp 5 tâm lý, giàu kinh nghiệm dạy học phân hóa (Biện pháp 3 & 4).
Hãy soạn LỜI GIẢI THÍCH ĐÚNG LỖI SAI và LỜI NHẬN XÉT GỬI HỌC SINH cho mã "${params.studentCode}" (Trạm: ${params.station}) ở bài "${params.lessonTitle}".

Tổng hợp điểm số:
- Phần trắc nghiệm (hệ thống tự chấm): ${mcqLine}
${params.essayTotalSummary ? `- Phần tự luận (giáo viên vừa chấm): ${params.essayTotalSummary}` : ''}
${params.teacherQuickNote?.trim() ? `- Lưu ý ngắn giáo viên muốn nhắc thêm: ${params.teacherQuickNote.trim()}` : ''}

Các câu làm sai / nhầm lẫn:
${params.wrongQuestions.length > 0 ? JSON.stringify(params.wrongQuestions) : '(Không có câu trắc nghiệm sai — em hoàn thành rất tốt phần trắc nghiệm!)'}
${params.essayAnswers && params.essayAnswers.length > 0 ? `\nBài tự luận và điểm giáo viên chấm:\n${JSON.stringify(params.essayAnswers)}` : ''}

Nguyên tắc bắt buộc:
- Lời nhận xét phải NHẤT QUÁN với cả điểm trắc nghiệm tự chấm và điểm tự luận giáo viên vừa chấm (ví dụ: trắc nghiệm tốt nhưng tự luận còn thiếu điểm thì khen trắc nghiệm trước rồi nhẹ nhàng chỉ ra chỗ cần cải thiện ở tự luận).
- Ngôn ngữ tích cực, khích lệ, gần gũi với học sinh lớp 5; tuyệt đối KHÔNG so sánh, chê bai hay gắn nhãn.
- Nếu em có lỗi sai: chỉ rõ em nhầm ở chỗ nào và giải thích cực kỳ dễ hiểu bằng ví dụ trực quan để em tự sửa.
- Nếu em làm đúng hết và đạt điểm cao cả 2 phần: khen ngợi cụ thể điểm mạnh và gợi mở thử thách mở rộng.

Trả về đúng JSON:
{
  "strengths": "Điểm mạnh / tiến bộ đáng khen của em",
  "detectedErrors": ["Lỗi cụ thể 1 (nếu có)"],
  "tailoredExplanation": "Lời giải thích đánh đúng chỗ hiểu nhầm của em (2-3 câu ngắn, dễ hiểu)",
  "encouragingFeedback": "Đoạn nhận xét hoàn chỉnh (3-4 câu) xưng hô 'Em...' tổng hợp cả kết quả trắc nghiệm và tự luận để giáo viên kiểm tra rồi gửi trực tiếp cho học sinh",
  "nextStepTip": "Gợi ý 1 việc nhỏ em nên luyện thêm ngay"
}`;

  const res = await generateContentWithModelFallback({
    label: 'ai-student-feedback',
    thinkingLevel: ThinkingLevel.LOW,
    maxOutputTokens: 2048,
    responseMimeType: 'application/json',
    systemInstruction: SYSTEM_PEDAGOGY_TOAN5,
    contents: prompt,
  });

  const parsed = JSON.parse(cleanJsonText(res.text)) as Partial<AiStudentFeedbackSuggestion>;
  return {
    studentLabel: params.realLabel,
    strengths: String(parsed.strengths ?? 'Em đã cố gắng hoàn thành bài tập đúng hạn.').trim(),
    detectedErrors: Array.isArray(parsed.detectedErrors)
      ? parsed.detectedErrors.map((e) => String(e).trim()).filter(Boolean)
      : [],
    tailoredExplanation: String(parsed.tailoredExplanation ?? '').trim(),
    encouragingFeedback: String(parsed.encouragingFeedback ?? '').trim(),
    nextStepTip: String(parsed.nextStepTip ?? '').trim(),
  };
};

/**
 * AI 6: Đề xuất bộ bài tập tiếp theo cá nhân hóa dựa trên kết quả học tập & lỗ hổng vừa phân tích.
 */
export const proposeNextExercisesAI = async (params: {
  lessonTitle: string;
  objectives?: string[];
  errorSummary: string;
  reviewTopics: string[];
  focusNote?: string;
}): Promise<AiNextExerciseProposal> => {
  const prompt = `Dựa trên kết quả học tập và các lỗi sai vừa phân tích của lớp 5 ở bài "${params.lessonTitle}", hãy thiết kế BỘ BÀI TẬP TIẾP THEO PHÂN HÓA 3 TRẠM nhằm khắc phục đúng lỗ hổng kiến thức và phát triển năng lực.
- Yêu cầu cần đạt: ${(params.objectives ?? []).join('; ') || 'Chuẩn SGK Toán 5 KNTT'}
- Tóm tắt lỗi sai phát hiện: ${params.errorSummary}
- Nội dung cần ôn tập: ${params.reviewTopics.join('; ')}
${params.focusNote ? `- Yêu cầu thêm của GV: ${params.focusNote}` : ''}

Yêu cầu sản phẩm:
- Mỗi trạm ("khoi-hanh", "tang-toc", "but-pha") gồm đúng 2 câu trắc nghiệm (4 phương án, đáp án đúng trùng nguyên văn 1 phương án, có hint không lộ đáp án và explanation chi tiết).
  + Trạm Khởi hành: đánh trực tiếp vào lỗi sai nền tảng vừa phát hiện, số liệu đơn giản, gợi ý rõ.
  + Trạm Tăng tốc: luyện vận dụng chính xác, tránh bẫy chữ số 0 / đổi đơn vị.
  + Trạm Bứt phá: bài toán phát hiện lỗi sai hoặc tình huống thực tế nâng cao.
- Kèm 1 câu tự luận yêu cầu học sinh giải thích cách làm hoặc sửa lỗi sai.
- Tự kiểm tra toán học thật chính xác, dùng dấu phẩy cho số thập phân.

Trả về JSON đúng cấu trúc:
{
  "focusSummary": "Trọng tâm của bộ bài tập tiếp nối này",
  "rationale": "Vì sao AI đề xuất đúng các bài tập này dựa trên kết quả vừa thu được",
  "stations": {
    "khoi-hanh": [{"text":"...","options":["...","...","...","..."],"correct":"...","hint":"...","explanation":"..."}],
    "tang-toc": [{"text":"...","options":["...","...","...","..."],"correct":"...","hint":"...","explanation":"..."}],
    "but-pha": [{"text":"...","options":["...","...","...","..."],"correct":"...","hint":"...","explanation":"..."}]
  },
  "essays": [{"prompt": "...", "maxScore": 5}]
}`;

  const res = await generateContentWithModelFallback({
    label: 'ai-next-exercises',
    thinkingLevel: ThinkingLevel.MEDIUM,
    maxOutputTokens: 8192,
    responseMimeType: 'application/json',
    systemInstruction: SYSTEM_PEDAGOGY_TOAN5,
    contents: prompt,
  });

  const parsed = JSON.parse(cleanJsonText(res.text)) as {
    focusSummary?: string;
    rationale?: string;
    stations?: Partial<
      Record<
        StationTier,
        { text?: string; options?: unknown[]; correct?: string; hint?: string; explanation?: string }[]
      >
    >;
    essays?: { prompt?: string; maxScore?: number }[];
  };

  const cleanList = (
    raw: { text?: string; options?: unknown[]; correct?: string; hint?: string; explanation?: string }[] | undefined,
  ) =>
    (Array.isArray(raw) ? raw : [])
      .map((q) => ({
        text: String(q.text ?? '').trim(),
        options: Array.isArray(q.options) ? q.options.map((o) => String(o).trim()) : [],
        correct: String(q.correct ?? '').trim(),
        hint: String(q.hint ?? '').trim() || undefined,
        explanation: String(q.explanation ?? '').trim(),
      }))
      .filter((q) => q.text && q.options.length >= 2 && q.options.includes(q.correct));

  return {
    focusSummary: parsed.focusSummary?.trim() || 'Bài tập củng cố và phát triển theo kết quả học tập',
    rationale: parsed.rationale?.trim() || 'Thiết kế sát các lỗi sai vừa nhận diện ở bài trước.',
    stations: {
      'khoi-hanh': cleanList(parsed.stations?.['khoi-hanh']),
      'tang-toc': cleanList(parsed.stations?.['tang-toc']),
      'but-pha': cleanList(parsed.stations?.['but-pha']),
    },
    essays: (Array.isArray(parsed.essays) ? parsed.essays : [])
      .map((e) => ({
        prompt: String(e.prompt ?? '').trim(),
        maxScore: Number(e.maxScore) > 0 ? Number(e.maxScore) : 5,
      }))
      .filter((e) => e.prompt.length > 0),
  };
};

export interface HomeworkGroupingItemInput {
  uid: string;
  code: string; // Mã ẩn danh HS01, HS02...
  realName: string; // Chỉ giữ cục bộ trên máy GV, KHÔNG gửi lên AI
  currentGroup: StationTier;
  scoreSummary: string;
  wrongDetails: string[];
  essaySnippets: string[];
}

export interface HomeworkGroupingResult {
  summary: string;
  assignments: {
    uid: string;
    studentName: string;
    recommendedGroup: StationTier;
    reason: string;
  }[];
}

/**
 * AI phân nhóm học sinh dựa trên bài tập đã làm (đã ẩn danh HS01, HS02...):
 * - "khoi-hanh": Nhóm HS cần hỗ trợ
 * - "tang-toc": Nhóm HS đạt yêu cầu
 * - "but-pha": Nhóm HS có năng lực tốt
 */
export const classifyStudentsFromHomeworkAI = async (params: {
  assignmentTitle: string;
  lessonTitle: string;
  passingScore: number;
  students: HomeworkGroupingItemInput[];
}): Promise<HomeworkGroupingResult> => {
  const codeToStudent = new Map<string, HomeworkGroupingItemInput>();
  const safeRows = params.students.map((s) => {
    codeToStudent.set(s.code, s);
    return {
      code: s.code,
      nhomHienTai: s.currentGroup,
      ketQua: s.scoreSummary,
      cauChuaDung: s.wrongDetails.slice(0, 6),
      baiTuLuan: s.essaySnippets.slice(0, 3),
    };
  });

  const prompt = `Bạn là trợ lý sư phạm môn Toán lớp 5 hỗ trợ giáo viên phân nhóm học sinh dựa trên bài tập thực tế học sinh vừa làm.
Bài giao: "${params.assignmentTitle}" (${params.lessonTitle}). Ngưỡng đạt chuẩn: ${params.passingScore}%.

Dữ liệu bài làm của từng học sinh (đã mã hóa ẩn danh, không có tên thật):
${JSON.stringify(safeRows)}

Hãy xếp MỖI học sinh vào ĐÚNG 1 trong 3 nhóm năng lực sau:
- "khoi-hanh" (Nhóm HS cần hỗ trợ): làm sai nhiều câu cơ bản, chưa hoàn thành bài tập SGK bắt buộc, đạt dưới ngưỡng chuẩn hoặc còn lúng túng rõ ở phần tự luận.
- "tang-toc" (Nhóm HS đạt yêu cầu): hoàn thành tốt phần cơ bản/SGK đạt yêu cầu chuẩn, có thể còn một vài lỗi nhỏ ở câu vận dụng.
- "but-pha" (Nhóm HS có năng lực tốt): làm chính xác rất cao (≥ 90%), trình bày tự luận chặt chẽ hoặc hoàn thành tốt thêm các câu mở rộng tư duy.

Yêu cầu bắt buộc:
- Dùng ngôn ngữ sư phạm tích cực, khách quan, tuyệt đối không gắn nhãn chê bai học sinh.
- Phải trả đầy đủ tất cả ${safeRows.length} mã học sinh đã cung cấp.
- Mỗi lý do ngắn gọn 1 câu (tối đa 22 từ) bám sát bài làm thực tế.

Trả về JSON đúng cấu trúc:
{
  "summary": "Nhận xét tổng quan bức tranh phân hóa của lớp trong 2 câu",
  "assignments": [
    {
      "code": "HS01",
      "recommendedGroup": "khoi-hanh" | "tang-toc" | "but-pha",
      "reason": "Lý do ngắn gọn bám sát kết quả bài làm"
    }
  ]
}`;

  const res = await generateContentWithModelFallback({
    label: 'ai-classify-homework-groups',
    thinkingLevel: ThinkingLevel.MEDIUM,
    maxOutputTokens: 6144,
    responseMimeType: 'application/json',
    systemInstruction: SYSTEM_PEDAGOGY_TOAN5,
    contents: prompt,
  });

  const parsed = JSON.parse(cleanJsonText(res.text)) as {
    summary?: string;
    assignments?: { code?: string; recommendedGroup?: StationTier; reason?: string }[];
  };

  const valid: StationTier[] = ['khoi-hanh', 'tang-toc', 'but-pha'];
  const seen = new Set<string>();
  const out: HomeworkGroupingResult['assignments'] = [];

  for (const row of parsed.assignments ?? []) {
    const code = String(row.code ?? '').toUpperCase().trim();
    const st = codeToStudent.get(code);
    if (!st || seen.has(code)) continue;
    seen.add(code);
    out.push({
      uid: st.uid,
      studentName: st.realName,
      recommendedGroup: valid.includes(row.recommendedGroup as StationTier)
        ? (row.recommendedGroup as StationTier)
        : st.currentGroup,
      reason: String(row.reason ?? '').trim() || 'Đề xuất dựa trên kết quả bài tập đã nộp.',
    });
  }

  for (const st of params.students) {
    if (!seen.has(st.code)) {
      out.push({
        uid: st.uid,
        studentName: st.realName,
        recommendedGroup: st.currentGroup,
        reason: 'Giữ nguyên nhóm hiện tại để giáo viên xem xét thêm.',
      });
    }
  }

  return {
    summary:
      parsed.summary?.trim() ||
      'AI đã phân tích bài làm đã nộp và đề xuất xếp học sinh vào 3 nhóm năng lực để thầy/cô duyệt hoặc điều chỉnh thủ công.',
    assignments: out,
  };
};
