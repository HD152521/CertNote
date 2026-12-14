export type Language = 'ko' | 'en';

/**
 * Normalize language from untrusted input (API requests, query params)
 * Defaults to 'ko' for unknown values
 */
export function normalizeLanguage(input: unknown): Language {
  return input === 'en' ? 'en' : 'ko';
}

/**
 * Detect language from pathname
 * /en/* → 'en', else 'ko'
 */
export function detectLanguage(pathname: string): Language {
  return pathname.startsWith('/en') ? 'en' : 'ko';
}

/** Client-readable cookie holding the user's language preference. */
export const LANG_COOKIE = 'lang';

/** One year — the preference should outlive a study break. */
export const LANG_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

// 별도의 영어판 URL을 가진 공개 페이지. 언어가 URL로만 결정돼야 크롤러가 본 것과
// 사용자가 본 것이 갈리지 않는다. (쿠키로 흔들면 같은 URL이 사람마다 다른 언어로 나와
// canonical/hreflang이 무의미해진다.)
//   '/'                  ↔ '/en'
//   '/aws/*', '/linux/*' ↔ '/en/*'
// Phase1에서 공개 URL이 섹션 세그먼트(/aws·/linux)로 바뀌었다. 레거시 '/aws-certs'는
// next.config.ts에서 301되지만, 리다이렉트 전파 창 동안의 안전을 위해 남겨 둔다(항상 ko).
// /pricing 은 영어판 URL이 없어 여기 없다 — 쿠키가 결정하고, HTML 소스는 한국어로 남아 그대로 색인된다.
// 정보 페이지(/about·/roadmap·/changelog·/contact·/terms·/privacy)는 영어판(/en/...)이 있어 URL 이 언어를 정한다
// (짝 표는 enEdition.ts 의 EN_INFO_PAIRS). 실습(/lab·/lab/<id>)도 /en/lab 영어판이 있어 같다.
const PUBLIC_KO_PREFIXES = ['/aws', '/linux', '/kubernetes', '/aws-certs', '/about', '/roadmap', '/changelog', '/contact', '/terms', '/privacy', '/lab'] as const;

function isPublicKoPath(pathname: string): boolean {
  if (pathname === '/') return true;
  return PUBLIC_KO_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

/**
 * Resolve the language for a request.
 *
 * Precedence:
 *  1. `/en/*` — URL wins. These are indexed English content pages.
 *  2. Indexed Korean pages (`/`, `/aws-certs/*`, `/about`, `/privacy` and the other info pages) — always Korean.
 *  3. Everything else (login-gated app pages, auth screens) — the `lang` cookie.
 *
 * Keeping indexed pages URL-deterministic is what lets the cookie exist at all:
 * crawlers and users always agree on those, so only noindex surfaces vary.
 */
export function resolveLanguage(pathname: string, cookieLang: unknown): Language {
  if (pathname === '/en' || pathname.startsWith('/en/')) return 'en';
  if (isPublicKoPath(pathname)) return 'ko';
  return normalizeLanguage(cookieLang);
}

/**
 * True when the `lang` cookie — not the URL — decides this page's language.
 * Derived from `resolveLanguage` itself so the two can never drift apart.
 */
export function isLanguageCookieAuthoritative(pathname: string): boolean {
  return resolveLanguage(pathname, 'en') !== resolveLanguage(pathname, 'ko');
}

/**
 * generateMetadata의 `alternates.languages`에 넣을 ko/en hreflang 세트.
 * `x-default`는 선택이며, 있으면 항상 ko URL을 가리킨다(이 사이트의 기본/색인 언어가 한국어).
 */
export interface HreflangAlternates {
  ko: string;
  en: string;
  'x-default'?: string;
  // Next.js의 Metadata['alternates']['languages']는 `${Lowercase<string>}-${string}` 패턴의
  // 인덱스 시그니처를 요구하는 매핑 타입이라 고정 필드만으로는 대입되지 않는다.
  [langTag: string]: string | undefined;
}

/**
 * ko/en 두 URL이 서로의 번역본임을 선언하는 hreflang 세트를 만드는 단일 출처.
 *
 * hreflang은 상호 참조(A→B, B→A)가 성립해야만 구글이 신뢰한다 — 한쪽 페이지에서만 고치면
 * 곧바로 깨진다. ko 페이지와 en 페이지 양쪽에서 반드시 **같은 koUrl/enUrl 인자**로 이 함수를
 * 호출하면, 두 페이지의 `languages` 객체가 자동으로 동일해져 상호 참조와 자기참조
 * (각 페이지가 자기 자신도 hreflang 목록에 포함하는 것)를 동시에 만족한다.
 *
 * 영어판이 없는 콘텐츠(예: linux-master-1)는 이 함수를 호출하지 말고 `languages: undefined`를
 * 반환할 것 — 존재하지 않는 URL을 가리키는 hreflang은 클러스터 전체를 무효화한다.
 */
export function hreflangPair(koUrl: string, enUrl: string, options: { xDefault?: boolean } = {}): HreflangAlternates {
  const languages: HreflangAlternates = { ko: koUrl, en: enUrl };
  if (options.xDefault) languages['x-default'] = koUrl;
  return languages;
}

/**
 * Common UI strings (loading, error, confirm, save, etc.)
 * Use t() helper to access: t(lang, 'loading')
 */
export const COMMON_STRINGS = {
  ko: {
    // Navigation & Layout
    home: '홈',
    dashboard: '대시보드',
    mockExam: '모의고사',
    notebook: '오답 노트',
    review: '복습',
    settings: '설정',
    account: '계정',
    logout: '로그아웃',

    // Auth
    login: '로그인',
    signup: '회원가입',
    forgotPassword: '비밀번호 찾기',
    resetPassword: '비밀번호 재설정',
    verifyEmail: '이메일 인증',
    email: '이메일',
    password: '비밀번호',
    confirmPassword: '비밀번호 확인',
    loginEmail: '이메일로 로그인',
    signupEmail: '이메일로 회원가입',
    forgotPasswordQuestion: '비밀번호를 잊으셨나요?',
    alreadyHaveAccount: '이미 계정이 있으신가요?',
    dontHaveAccount: '계정이 없으신가요?',
    pleaseCheckEmail: '이메일을 확인하세요',
    weSentResetLink: '입력하신 이메일이 가입되어 있다면 재설정 링크를 보냈습니다. 메일함을 확인해 주세요.',
    enterEmailForReset: '가입한 이메일을 입력하면 재설정 링크를 보내드립니다.',
    sendResetLink: '재설정 링크 받기',
    sending: '전송 중…',
    newPassword: '새 비밀번호',
    enterNewPassword: '새 비밀번호를 입력하세요 (8자 이상).',
    changePassword: '비밀번호 변경',
    changing: '변경 중…',
    passwordChanged: '비밀번호가 변경되었습니다. 로그인 페이지로 이동합니다…',
    invalidLink: '유효하지 않은 링크입니다. 재설정을 다시 요청해 주세요.',
    backToLogin: '로그인으로 돌아가기',
    backToHome: '홈으로 돌아가기',
    verifyingEmail: '이메일 인증 중…',
    emailVerified: '이메일 인증이 완료되었습니다.',
    networkError: '네트워크 오류가 발생했습니다.',
    requestFailed: '요청에 실패했습니다.',
    name: '이름',
    birthdate: '생년월일',
    targetCert: '목표 자격증',
    occupation: '직업',
    purpose: '학습 목적',
    experienceLevel: '현재 수준/경력',
    additionalInfo: '추가 정보',
    additionalInfoDesc: '선택 · 더 맞는 학습을 추천해 드려요',
    selectOne: '선택해 주세요',
    doNotSelect: '선택 안 함',
    consentText: '(필수) 이름·생년월일 등 입력 정보를 서비스 제공 및 개선 목적으로 수집·이용하는 데 동의합니다.',
    or: '또는',
    continueWithGoogle: 'Google로 계속하기',
    googleContinueText: '구글로 계속하면',
    googleAgreeTerms: '에 동의하는 것으로 간주됩니다.',
    myPage: '마이페이지',
    subscriptionPlan: '구독',
    pro: 'Pro',
    noExpiration: '무기한',
    expiresOn: '~',
    upgradeButton: '업그레이드',
    viewStats: '학습 통계 보기 →',
    pushNotificationTitle: '학습 알림을 받을까요?',
    pushNotificationDesc: '복습할 카드가 쌓이면 매일 정해진 시각에 알려드려요. 설정에서 언제든 끌 수 있어요.',
    enableNotifications: '알림 받기',
    later: '나중에',

    // Subscription & Pricing
    pricing: '요금',
    freePlan: 'Free 플랜',
    proPlan: 'Pro 플랜',
    upgrade: 'Pro로 업그레이드',
    subscribe: '구독하기',
    monthlyBilling: '월간 결제',
    annualBilling: '연간 결제',
    currentPlan: '현재 플랜',
    renewalDate: '갱신일',
    changePayment: '결제 정보 변경',
    cancelSubscription: '구독 취소',
    billingHistory: '결제 내역',
    subscriptionManagement: '구독 관리',
    manageYourPlan: '현재 플랜을 관리하고 청구 정보를 확인하세요.',
    upgradeHeading: 'Pro 플랜 업그레이드',
    accessAllContent: '모든 자격증, 모의고사, 무제한 복습에 접근하세요.',
    allCertifications: '모든 자격증, 모든 콘텐츠',
    mockExams: '모의고사 (자격증별 65~75문항)',
    unlimitedSRS: '무제한 SRS 복습',
    incorrectAnswersNote: '오답 노트 & 성적 분석',
    week1FullAccess: '각 자격증 Week1 전체',
    basicPractice: '기본 연습 문제',
    noMockExams: '모의고사',
    noWeek2Plus: 'Week2+ 콘텐츠',
    recommended: '추천',
    safePayment: '🔒 안전한 결제',
    encryptedPayments: '모든 결제는 암호화됩니다',
    refundPolicy: '💰 환불 정책',
    refundAvailable: '7일 이내 환불 가능',
    customerSupport: '📞 고객 지원',
    emailSupport: '24시간 이메일 지원',
    billingCycle: '청구 주기',
    cardInfo: '카드 정보',
    cardNumber: '카드 번호 (16자리)',
    expiryDate: 'MM/YY',
    cvcCode: 'CVC',
    subtotal: '소계',
    tax: '세금 (VAT)',
    included: '포함',
    total: '총액',
    processing: '처리 중...',
    checkout: '결제하기',
    continueTerms: '계속하면 CertNote의',
    termsOfService: '약관',
    privacyPolicy: '개인정보처리방침',
    agreeTerms: '에 동의하는 것입니다.',
    testCard: '💡 현재는 결제 게이트웨이 연동 중입니다. 테스트 카드: 4111 1111 1111 1111',
    currentPlanIs: '현재 플랜:',
    allCertificationsAccess: '모든 자격증과 모의고사에 접근 가능합니다.',
    week1Only: '각 자격증의 Week1만 접근 가능합니다.',
    daysRemaining: '일 남음',
    subscriptionExpired: '구독이 만료되었습니다',
    active: '활성',
    free: '무료',
    faq: '자주 묻는 질문',
    cancelSubscriptionQuestion: '구독을 취소하면 어떻게 되나요?',
    cancelSubscriptionAnswer: '취소 즉시 유료 기능 접근이 중단되며, 환불은 되지 않습니다.',
    changePaymentQuestion: '결제 정보를 변경할 수 있나요?',
    changePaymentAnswer: '네, 아래 \'결제 정보 변경\' 버튼으로 카드를 업데이트할 수 있습니다.',
    monthlyToAnnualQuestion: '월간에서 연간으로 변경하면?',
    monthlyToAnnualAnswer: '남은 달을 크레딧으로 환산해 차액만 청구됩니다.',
    monthly: '월간',
    annual: '연간',
    noPaymentHistory: '아직 결제 기록이 없습니다.',
    date: '날짜',
    amount: '금액',
    status: '상태',
    successStatus: '성공',
    failed: '실패',
    pending: '대기중',

    // Common
    loading: '로딩 중...',
    saving: '저장 중...',
    error: '오류',
    success: '성공',
    cancel: '취소',
    confirm: '확인',
    save: '저장',
    delete: '삭제',
    edit: '편집',
    close: '닫기',
    back: '뒤로',
    next: '다음',
    search: '검색',
    noResults: '결과 없음',
    tryAgain: '다시 시도',
    somethingWentWrong: '오류가 발생했습니다',
  },
  en: {
    // Navigation & Layout
    home: 'Home',
    dashboard: 'Dashboard',
    mockExam: 'Mock Exams',
    notebook: 'Notebook',
    review: 'Review',
    settings: 'Settings',
    account: 'Account',
    logout: 'Logout',

    // Auth
    login: 'Login',
    signup: 'Sign Up',
    forgotPassword: 'Forgot Password',
    resetPassword: 'Reset Password',
    verifyEmail: 'Verify Email',
    email: 'Email',
    password: 'Password',
    confirmPassword: 'Confirm Password',
    loginEmail: 'Login with Email',
    signupEmail: 'Sign Up with Email',
    forgotPasswordQuestion: 'Forgot your password?',
    alreadyHaveAccount: 'Already have an account?',
    dontHaveAccount: "Don't have an account?",
    pleaseCheckEmail: 'Check your email',
    weSentResetLink: "If your email is registered, we've sent you a password reset link. Please check your inbox.",
    enterEmailForReset: 'Enter your registered email and we will send you a reset link.',
    sendResetLink: 'Send Reset Link',
    sending: 'Sending…',
    newPassword: 'New Password',
    enterNewPassword: 'Enter your new password (at least 8 characters).',
    changePassword: 'Change Password',
    changing: 'Changing…',
    passwordChanged: 'Password changed. Redirecting to login…',
    invalidLink: 'Invalid link. Please request a password reset again.',
    backToLogin: 'Back to Login',
    backToHome: 'Back to Home',
    verifyingEmail: 'Verifying email…',
    emailVerified: 'Email verified successfully.',
    networkError: 'Network error occurred. Please try again.',
    requestFailed: 'Request failed. Please try again.',
    name: 'Name',
    birthdate: 'Date of Birth',
    targetCert: 'Target Certification',
    occupation: 'Occupation',
    purpose: 'Purpose of Study',
    experienceLevel: 'Current Level/Experience',
    additionalInfo: 'Additional Information',
    additionalInfoDesc: 'Optional - helps us recommend better learning',
    selectOne: 'Select one',
    doNotSelect: 'Not selected',
    consentText: '(Required) I agree to the collection and use of the above information for service provision and improvement purposes.',
    or: 'Or',
    continueWithGoogle: 'Continue with Google',
    googleContinueText: 'By continuing with Google, you agree to our',
    googleAgreeTerms: '.',
    myPage: 'My Account',
    subscriptionPlan: 'Subscription',
    pro: 'Pro',
    noExpiration: 'No expiration',
    expiresOn: 'Expires ~',
    upgradeButton: 'Upgrade',
    viewStats: 'View learning statistics →',
    pushNotificationTitle: 'Enable Learning Notifications?',
    pushNotificationDesc: "We'll notify you daily when you have cards to review. You can turn it off anytime in settings.",
    enableNotifications: 'Enable Notifications',
    later: 'Later',

    // Subscription & Pricing
    pricing: 'Pricing',
    freePlan: 'Free Plan',
    proPlan: 'Pro Plan',
    upgrade: 'Upgrade to Pro',
    subscribe: 'Subscribe',
    monthlyBilling: 'Monthly Billing',
    annualBilling: 'Annual Billing',
    currentPlan: 'Current Plan',
    renewalDate: 'Renewal Date',
    changePayment: 'Change Payment Method',
    cancelSubscription: 'Cancel Subscription',
    billingHistory: 'Billing History',
    subscriptionManagement: 'Subscription Management',
    manageYourPlan: 'Manage your current plan and review billing information.',
    upgradeHeading: 'Upgrade to Pro Plan',
    accessAllContent: 'Access all certifications, mock exams, and unlimited review.',
    allCertifications: 'All certifications, all content',
    mockExams: 'Mock exams (65-75 questions per certification)',
    unlimitedSRS: 'Unlimited SRS review',
    incorrectAnswersNote: 'Incorrect answers note & score analysis',
    week1FullAccess: 'Full Week1 access to each certification',
    basicPractice: 'Basic practice questions',
    noMockExams: 'Mock exams',
    noWeek2Plus: 'Week2+ content',
    recommended: 'Recommended',
    safePayment: '🔒 Safe Payment',
    encryptedPayments: 'All payments are encrypted',
    refundPolicy: '💰 Refund Policy',
    refundAvailable: 'Refund available within 7 days',
    customerSupport: '📞 Customer Support',
    emailSupport: '24-hour email support',
    billingCycle: 'Billing Cycle',
    cardInfo: 'Card Information',
    cardNumber: 'Card Number (16 digits)',
    expiryDate: 'MM/YY',
    cvcCode: 'CVC',
    subtotal: 'Subtotal',
    tax: 'Tax (VAT)',
    included: 'Included',
    total: 'Total',
    processing: 'Processing...',
    checkout: 'Complete Payment',
    continueTerms: 'By continuing, you agree to CertNote\'s',
    termsOfService: 'Terms of Service',
    privacyPolicy: 'Privacy Policy',
    agreeTerms: '.',
    testCard: '💡 Currently integrating payment gateway. Test card: 4111 1111 1111 1111',
    currentPlanIs: 'Current Plan:',
    allCertificationsAccess: 'You have access to all certifications and mock exams.',
    week1Only: 'You have access to Week1 only for each certification.',
    daysRemaining: 'days remaining',
    subscriptionExpired: 'Your subscription has expired',
    active: 'Active',
    free: 'Free',
    faq: 'Frequently Asked Questions',
    cancelSubscriptionQuestion: 'What happens when I cancel my subscription?',
    cancelSubscriptionAnswer: 'Your access to premium features will be stopped immediately, and no refunds will be issued.',
    changePaymentQuestion: 'Can I change my payment information?',
    changePaymentAnswer: 'Yes, you can update your card using the \'Change Payment Method\' button below.',
    monthlyToAnnualQuestion: 'What if I switch from monthly to annual?',
    monthlyToAnnualAnswer: 'We\'ll credit your remaining days and charge only the difference.',
    monthly: 'Monthly',
    annual: 'Annual',
    noPaymentHistory: 'No payment history yet.',
    date: 'Date',
    amount: 'Amount',
    status: 'Status',
    successStatus: 'Success',
    failed: 'Failed',
    pending: 'Pending',

    // Common
    loading: 'Loading...',
    saving: 'Saving...',
    error: 'Error',
    success: 'Success',
    cancel: 'Cancel',
    confirm: 'Confirm',
    save: 'Save',
    delete: 'Delete',
    edit: 'Edit',
    close: 'Close',
    back: 'Back',
    next: 'Next',
    search: 'Search',
    noResults: 'No results',
    tryAgain: 'Try Again',
    somethingWentWrong: 'Something went wrong',
  },
} as const;

/**
 * Helper to get translated string
 * @example t('en', 'loading') → 'Loading...'
 */
export function t(lang: Language, key: keyof typeof COMMON_STRINGS.ko): string {
  return COMMON_STRINGS[lang][key];
}
