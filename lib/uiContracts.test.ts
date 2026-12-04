import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { sanitizeLikeTerm } from "./search.ts";

const repositoryRoot = join(dirname(fileURLToPath(import.meta.url)), "..");

function collectTsxFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);

    if (entry.isDirectory()) {
      return collectTsxFiles(path);
    }

    return entry.isFile() && entry.name.endsWith(".tsx") ? [path] : [];
  });
}

function readRepositoryFile(path: string): string {
  return readFileSync(join(repositoryRoot, path), "utf8");
}

test("reachable UI source contains no placeholder hash destinations", () => {
  const files = [
    ...collectTsxFiles(join(repositoryRoot, "app")),
    ...collectTsxFiles(join(repositoryRoot, "components")),
  ];

  for (const file of files) {
    const source = readFileSync(file, "utf8");
    const relativePath = file.slice(repositoryRoot.length + 1);

    assert.doesNotMatch(
      source,
      /href\s*=\s*["']#["']/,
      `${relativePath} must not expose href="#"`,
    );
    assert.doesNotMatch(
      source,
      /\?\?\s*["']#["']/,
      `${relativePath} must not fall back to a placeholder hash`,
    );
  }
});

test("dashboard names the generic WhatsApp count as activity records", () => {
  const dashboardComponent = readRepositoryFile("components/dashboard/Dashboard.tsx");
  const dashboardModel = readRepositoryFile("lib/dashboard.ts");

  assert.match(dashboardComponent, /title: "WhatsApp activity records"/);
  assert.match(dashboardComponent, /snapshot\.whatsappActivityRecords/);
  assert.doesNotMatch(dashboardComponent, /WhatsApp Replies|whatsappReplies/);

  assert.match(dashboardModel, /whatsappActivityRecords: number/);
  assert.match(dashboardModel, /\.eq\("category", "whatsapp"\)/);
  assert.doesNotMatch(dashboardModel, /whatsappReplies/);
});

test("dashboard fragment shortcuts never claim a separate active page", () => {
  const sidebar = readRepositoryFile("components/dashboard/Sidebar.tsx");
  const quickActions = readRepositoryFile("components/dashboard/QuickActions.tsx");

  for (const destination of ["calls", "appointments", "analytics"]) {
    assert.match(sidebar, new RegExp(`/dashboard#${destination}`));
    assert.match(quickActions, new RegExp(`/dashboard#${destination}`));
  }

  assert.match(quickActions, /title: "Review inbox"/);
  assert.match(quickActions, /href: "\/conversations"/);
  assert.match(quickActions, /pendingDrafts/);

  assert.match(sidebar, /const isFragmentShortcut = item\.href\.includes\("#"\)/);
  assert.match(sidebar, /!isFragmentShortcut/);
  assert.match(sidebar, /aria-current=\{isActive \? "page" : undefined\}/);
});

test("ResetPasswordForm enforces accessible password and confirmation inputs", () => {
  const source = readRepositoryFile("components/auth/ResetPasswordForm.tsx");

  assert.match(
    source,
    /label\s+htmlFor="password"/,
    "ResetPasswordForm must label the password input",
  );
  assert.match(
    source,
    /id="password"/,
    "ResetPasswordForm must provide an id for the password input",
  );
  assert.match(
    source,
    /label\s+htmlFor="password-confirmation"/,
    "ResetPasswordForm must label the confirmation input",
  );
  assert.match(
    source,
    /id="password-confirmation"/,
    "ResetPasswordForm must provide an id for the confirmation input",
  );
  assert.match(
    source,
    /aria-invalid=\{!!errorMessage\}/,
    "ResetPasswordForm must surface error state to screen readers",
  );
});

test("public auth forms expose visible labels, pending state, and focused feedback", () => {
  const feedback = readRepositoryFile("components/auth/AuthFeedback.tsx");
  const forms = [
    "components/auth/LoginForm.tsx",
    "components/auth/SignupForm.tsx",
    "components/auth/ForgotPasswordForm.tsx",
    "components/auth/ResetPasswordForm.tsx",
  ].map(readRepositoryFile);

  assert.match(feedback, /feedbackRef\.current\?\.focus\(\{ preventScroll: true \}\)/);
  assert.match(feedback, /aria-live=\{kind === "error" \? "assertive" : "polite"\}/);
  assert.match(feedback, /aria-atomic="true"/);
  assert.match(feedback, /tabIndex=\{-1\}/);

  for (const source of forms) {
    assert.match(source, /<label htmlFor=/);
    assert.doesNotMatch(source, /<label[^>]+className="sr-only"/);
    assert.match(source, /<form[^>]+aria-busy=\{loading\}/);
    assert.match(source, /disabled=\{loading\}[\s\S]+aria-busy=\{loading\}/);
  }
});

test("auth forms cross-link between signup and login", () => {
  const login = readRepositoryFile("components/auth/LoginForm.tsx");
  const signup = readRepositoryFile("components/auth/SignupForm.tsx");

  assert.match(login, /href="\/signup"[\s\S]{0,200}Create an account/);
  assert.match(signup, /href="\/login"[\s\S]{0,200}Sign in/);
});

test("password fields let users reveal typed values instead of relying on memory", () => {
  const toggle = readRepositoryFile("components/auth/PasswordToggle.tsx");
  const login = readRepositoryFile("components/auth/LoginForm.tsx");
  const signup = readRepositoryFile("components/auth/SignupForm.tsx");
  const reset = readRepositoryFile("components/auth/ResetPasswordForm.tsx");

  assert.match(toggle, /aria-pressed=\{shown\}/);
  assert.match(toggle, /aria-label=\{shown \? "Hide password" : "Show password"\}/);
  assert.match(toggle, /type="button"/);

  assert.match(login, /type=\{showPassword \? "text" : "password"\}/);
  assert.match(login, /<PasswordToggle shown=\{showPassword\}/);

  assert.match(signup, /type=\{showPassword \? "text" : "password"\}/);
  assert.match(signup, /<PasswordToggle shown=\{showPassword\}/);

  assert.match(reset, /type=\{showPassword \? "text" : "password"\}/);
  assert.match(reset, /type=\{showConfirmation \? "text" : "password"\}/);
  assert.match(reset, /<PasswordToggle shown=\{showPassword\}/);
  assert.match(reset, /<PasswordToggle shown=\{showConfirmation\}/);
  assert.match(reset, /required/);
});

test("recovery forms each offer a way back to login", () => {
  const forgot = readRepositoryFile("components/auth/ForgotPasswordForm.tsx");
  const reset = readRepositoryFile("components/auth/ResetPasswordForm.tsx");

  for (const source of [forgot, reset]) {
    assert.match(source, /href="\/login"[\s\S]{0,300}Back to login/);
  }
});

test("signup form links the legal pages before creating an account", () => {
  const signup = readRepositoryFile("components/auth/SignupForm.tsx");

  assert.match(signup, /href="\/terms"[\s\S]{0,300}Terms of Service/);
  assert.match(signup, /href="\/privacy-policy"[\s\S]{0,300}Privacy Policy/);
  assert.match(signup, /By creating an account, you agree to the/);
});

test("AI Employee creation uses inline accessible feedback instead of browser alerts", () => {
  const source = readRepositoryFile("components/ai/NewAIEmployeeForm.tsx");

  assert.doesNotMatch(source, /\balert\(/);
  assert.match(source, /validateAIEmployeeInput/);
  assert.match(source, /<label htmlFor="employee-name"/);
  assert.match(source, /<label htmlFor="business-name"/);
  assert.match(source, /<label htmlFor="business-phone"/);
  assert.match(source, /<label htmlFor="employee-voice"/);
  assert.match(source, /<label htmlFor="employee-language"/);
  assert.match(source, /aria-busy=\{loading\}/);
  assert.match(source, /role=\{message\.type === "error" \? "alert" : "status"\}/);
  assert.match(source, /feedbackRef\.current\?\.focus\(\{ preventScroll: true \}\)/);
});

test("General Settings uses labeled bounded inputs and inline feedback", () => {
  const source = readRepositoryFile("components/ai/GeneralSettings.tsx");

  assert.doesNotMatch(source, /\balert\(/);
  assert.match(source, /validateAIEmployeeInput/);
  for (const id of [
    "general-name",
    "general-business",
    "general-department",
    "general-description",
    "general-greeting",
    "general-timezone",
    "general-hours",
  ]) {
    assert.match(source, new RegExp(`htmlFor="${id}"`));
    assert.match(source, new RegExp(`id="${id}"`));
  }
  assert.match(source, /aria-busy=\{saving \|\| deleting\}/);
  assert.match(source, /role=\{message\.type === "error" \? "alert" : "status"\}/);
  assert.match(source, /feedbackRef\.current\?\.focus\(\{ preventScroll: true \}\)/);
});

test("voice, phone, and legacy knowledge settings avoid alerts and expose feedback", () => {
  const feedback = readRepositoryFile("components/ai/SettingsFeedback.tsx");
  const files = [
    "components/ai/VoiceSettings.tsx",
    "components/ai/PhoneSetup.tsx",
    "components/ai/KnowledgeBase.tsx",
  ].map(readRepositoryFile);

  assert.match(feedback, /feedbackRef\.current\?\.focus\(\{ preventScroll: true \}\)/);
  assert.match(feedback, /aria-live=\{message\.type === "error" \? "assertive" : "polite"\}/);
  assert.match(feedback, /aria-atomic="true"/);

  for (const source of files) {
    assert.doesNotMatch(source, /\balert\(/);
    assert.match(source, /<form[^>]+aria-busy=\{saving\}/);
    assert.match(source, /<label htmlFor=/);
    assert.match(source, /<SettingsFeedback/);
    assert.match(source, /aria-busy=\{saving\}/);
  }

  assert.match(files[2], /Metadata only: DEXYBOR does not crawl, upload, index, or retrieve/);
  assert.match(files[2], /saved as metadata only/);
});

test("WhatsApp Setup uses bounded labeled inputs and focused inline feedback", () => {
  const source = readRepositoryFile("components/ai/WhatsAppSetup.tsx");

  assert.doesNotMatch(source, /\balert\(/);
  assert.match(source, /<form[^>]+aria-busy=\{saving\}/);
  assert.match(source, /htmlFor="whatsapp-phone-number-id"/);
  assert.match(source, /htmlFor="whatsapp-display-name"/);
  assert.match(source, /maxLength=\{200\}/);
  assert.match(source, /<SettingsFeedback id="whatsapp-settings-feedback"/);
  assert.match(source, /aria-busy=\{assigningChannelId === channel\.id\}/);
  assert.match(source, /Outbound sending is disabled|Outbound sending is enabled/);
  assert.match(source, /Outbound sending enabled/);
  assert.match(source, /Outbound sending disabled/);
  assert.match(source, /aiProviderStatusRow\(aiProviderStatus\)\.ok/);
  assert.match(source, /AI provider: safe mock \(default\)/);
  assert.match(source, /AI provider: OpenAI active/);
});

test("Knowledge Source Registry exposes associated controls and focused feedback", () => {
  const source = readRepositoryFile("components/ai/KnowledgeSourceRegistry.tsx");

  assert.match(source, /<form[^>]+aria-busy=\{busy\}/);
  assert.match(source, /htmlFor="knowledge-source-kind"/);
  assert.match(source, /htmlFor="knowledge-source-label"/);
  assert.match(source, /htmlFor="knowledge-source-url"/);
  assert.match(source, /htmlFor="knowledge-source-file-name"/);
  assert.match(source, /htmlFor="knowledge-source-file-type"/);
  assert.match(source, /htmlFor="knowledge-source-file-size"/);
  assert.match(source, /<SettingsFeedback id="knowledge-source-feedback"/);
  assert.match(source, /aria-busy=\{busy\}/);
  assert.match(source, /No content was uploaded or processed/);
  assert.match(source, /not uploaded, crawled, parsed, embedded, or used by AI/);
});

test("Structured Knowledge uses associated bounded fields and focused mutation feedback", () => {
  const source = readRepositoryFile("components/ai/StructuredKnowledgeManager.tsx");

  assert.ok(source.includes('htmlFor={`${idPrefix}-kind`}'));
  assert.ok(source.includes('htmlFor={`${idPrefix}-title`}'));
  assert.ok(source.includes('htmlFor={`${idPrefix}-question`}'));
  assert.ok(source.includes('htmlFor={`${idPrefix}-content`}'));
  assert.ok(source.includes('htmlFor={`${idPrefix}-verified`}'));
  assert.match(source, /maxLength=\{KNOWLEDGE_TITLE_MAX_LENGTH\}/);
  assert.match(source, /maxLength=\{KNOWLEDGE_QUESTION_MAX_LENGTH\}/);
  assert.match(source, /maxLength=\{KNOWLEDGE_CONTENT_MAX_LENGTH\}/);
  assert.match(source, /<form[^>]+aria-busy=\{busy\}/);
  assert.match(source, /<SettingsFeedback id="structured-knowledge-feedback"/);
  assert.match(source, /Knowledge entry deleted/);
  assert.match(source, /No file upload, crawling, embeddings, or hidden ingestion/);
});

test("Lifecycle controls expose pending state and focused safety feedback", () => {
  const source = readRepositoryFile("components/ai/LifecycleControls.tsx");

  assert.match(source, /aria-busy=\{saving\}/);
  assert.match(source, /<SettingsFeedback id="lifecycle-feedback"/);
  assert.match(source, /Higher-level workspace and channel safety gates still apply/);
  assert.match(source, /Automation remains paused for this employee/);
  assert.match(source, /validateLifecycleTransition/);
  assert.match(source, /transition_ai_employee_lifecycle/);
});

test("Workspace kill switch exposes focused fail-closed feedback and pending state", () => {
  const source = readRepositoryFile("components/dashboard/WorkspaceKillSwitch.tsx");

  assert.match(source, /aria-busy=\{saving\}/);
  assert.match(source, /<SettingsFeedback id="workspace-safety-feedback"/);
  assert.match(source, /canManageWorkspace\(state\.role\)/);
  assert.match(source, /Resume workspace automation\?/);
  assert.match(source, /AI drafts remain blocked/);
  assert.match(source, /Individual employee and channel safety gates still apply/);
  assert.match(source, /setWorkspaceAutomationPaused/);
});

test("Team role controls expose reversible selection and focused mutation feedback", () => {
  const source = readRepositoryFile("components/team/TeamMemberRole.tsx");

  assert.match(source, /aria-busy=\{saving\}/);
  assert.match(source, /htmlFor=\{`member-role-\$\{userId\}`\}/);
  assert.match(source, /aria-describedby=\{message \? `member-role-\$\{userId\}-feedback` : undefined\}/);
  assert.match(source, /setSelectedRole\(role\)/);
  assert.match(source, /<SettingsFeedback id=\{`member-role-\$\{userId\}-feedback`\}/);
  assert.match(source, /canManageWorkspace\(viewerRole\)/);
  assert.match(source, /Database role protections still apply/);
  assert.match(source, /updateTeamMemberRole/);
});

test("Conversation safety exposes focused fail-closed feedback and honest eligibility copy", () => {
  const source = readRepositoryFile("components/conversations/ConversationSafetyControl.tsx");

  assert.match(source, /aria-busy=\{saving\}/);
  assert.match(source, /<SettingsFeedback id="conversation-safety-feedback"/);
  assert.match(source, /canOperateWorkspace\(role\)/);
  assert.match(source, /Return this conversation to AI draft eligibility\?/);
  assert.match(source, /Inbound history may still be stored, but AI drafts remain blocked/);
  assert.match(source, /Workspace, employee, channel, and opt-out safety gates still apply/);
  assert.match(source, /setConversationHumanTakeover/);
});

test("Employee version restore exposes pending state and focused scope feedback", () => {
  const source = readRepositoryFile("components/ai/EmployeeVersionHistory.tsx");

  assert.match(source, /aria-busy=\{pending\}/);
  assert.match(source, /<SettingsFeedback id="version-restore-feedback"/);
  assert.match(source, /Restore this saved version\? Your current settings will remain in history/);
  assert.match(source, /Lifecycle, automation pause, channel assignment, and workspace safety gates were not changed/);
  assert.match(source, /restoreEmployeeVersionAction/);
  assert.match(source, /state\.restoredVersionId === version\.id/);
});

test("Employee sandbox exposes pending state, retained input, and focused results", () => {
  const source = readRepositoryFile("components/ai/EmployeeTestSandbox.tsx");
  const action = readRepositoryFile("app/ai-employees/[id]/test/actions.ts");

  assert.match(source, /const \[state, action, pending\] = useActionState/);
  assert.match(source, /<form[^>]+aria-busy=\{pending\}/);
  assert.match(source, /value=\{message\}/);
  assert.match(source, /useState\(state\.customerMessage\)/);
  assert.match(source, /feedbackRef\.current\?\.focus\(\{ preventScroll: true \}\)/);
  assert.match(source, /role="alert"[\s\S]+aria-live="assertive"[\s\S]+aria-atomic="true"/);
  assert.match(source, /role="status"[^>]+aria-live="polite"[^>]+aria-atomic="true"/);
  assert.match(action, /customerMessage: validation\.value/);
  assert.match(source, /Simulation only — not sent or saved/);
  assert.match(source, /<textarea[\s\S]+name="recentMessages"/);
  assert.match(source, /Prior customer turns \(optional\)/);
  assert.match(source, /\{priorTurnCount\}\/\{SANDBOX_MEMORY_MAX_TURNS\} prior turns entered/);
  assert.match(action, /parseSandboxRecentMessages\(formData\.get\("recentMessages"\)\)/);
  assert.match(action, /recalledTurns: result\.ok \? result\.recalledTurns : undefined/);
  assert.match(source, /Recalled \{state\.recalledTurns\} prior customer/);
});

test("employee sandbox message field shows a live character counter", () => {
  const source = readRepositoryFile("components/ai/EmployeeTestSandbox.tsx");

  assert.match(source, /setMessage/);
  assert.match(source, /onChange=\{\(e\) => setMessage\(e\.target\.value\)\}/);
  assert.match(source, /\{message\.length\}\/\{SANDBOX_INPUT_MAX_LENGTH\.toLocaleString\(\)\} characters/);
  assert.match(source, /value=\{message\}/);
  assert.match(source, /maxLength=\{SANDBOX_INPUT_MAX_LENGTH\}/);
});

test("employee sandbox prior-turn field shows a live turn count instead of a character ceiling", () => {
  const source = readRepositoryFile("components/ai/EmployeeTestSandbox.tsx");

  assert.match(source, /priorTurns/);
  assert.match(source, /\{priorTurnCount\}\/\{SANDBOX_MEMORY_MAX_TURNS\} prior turns entered/);
  assert.match(source, /\.split\(\/\\r\?\\n\/\)/);
  assert.match(source, /filter\(\(line\) => line\.length > 0\)/);
  assert.match(source, /name="recentMessages"/);
});

test("authenticated shell supports keyboard navigation and reduced motion", () => {
  const layout = readRepositoryFile("components/layout/AppLayout.tsx");
  const sidebar = readRepositoryFile("components/dashboard/Sidebar.tsx");
  const navbar = readRepositoryFile("components/dashboard/Navbar.tsx");
  const styles = readRepositoryFile("app/globals.css");

  assert.match(layout, /href="#main-content"/);
  assert.match(layout, /<main id="main-content" tabIndex=\{-1\}/);
  assert.match(sidebar, /aria-label="Workspace sidebar"/);
  assert.match(sidebar, /aria-label="Primary workspace navigation"/);
  assert.match(navbar, /<nav[\s\S]+aria-label="Workspace shortcuts"/);
  assert.match(styles, /:focus-visible[\s\S]+outline: 2px solid #22d3ee/);
  assert.match(styles, /\.skip-link:focus-visible[\s\S]+translateY\(0\)/);
  assert.match(styles, /@media \(prefers-reduced-motion: reduce\)/);
  assert.match(styles, /animation-duration: 0\.01ms !important/);
  assert.match(layout, /flex-col[\s\S]+lg:flex-row/);
  assert.match(layout, /p-4 sm:p-8/);
  assert.match(sidebar, /w-full[\s\S]+lg:w-64/);
  assert.match(sidebar, /grid-cols-2[\s\S]+sm:grid-cols-3[\s\S]+lg:block/);
  assert.match(navbar, /flex-wrap[\s\S]+sm:px-8/);
});

test("performance chart exposes an equivalent text summary and honest empty status", () => {
  const source = readRepositoryFile("components/dashboard/PerformanceChart.tsx");

  assert.match(source, /id="performance-overview-title"/);
  assert.match(source, /id="performance-overview-description"/);
  assert.match(source, /role="status"/);
  assert.match(source, /<figure[\s\S]+aria-labelledby="performance-overview-title"/);
  assert.match(source, /<div aria-hidden="true" className="h-full">/);
  assert.match(source, /<figcaption className="sr-only">/);
  assert.match(source, /point\.calls === 1 \? "call" : "calls"/);
  assert.match(source, /<AreaChart data=\{data\} accessibilityLayer=\{false\} tabIndex=\{-1\}>/);
});

test("dashboard analytics expose a named metrics list with semantic cards", () => {
  const source = readRepositoryFile("components/dashboard/AnalyticsCards.tsx");

  assert.match(source, /<ul[\s\S]+aria-label="Dashboard metrics"/);
  assert.match(source, /<motion\.li/);
  assert.match(source, /<h2 className="text-sm text-zinc-400">/);
  assert.match(source, /<p className="text-4xl font-bold mt-3">/);
  assert.match(source, /aria-hidden="true"/);
  assert.doesNotMatch(source, /<motion\.div/);
});

test("dashboard analytics cards support optional links and the snapshot graphs delivery rates", () => {
  const source = readRepositoryFile("components/dashboard/AnalyticsCards.tsx");
  const dashboard = readRepositoryFile("components/dashboard/Dashboard.tsx");
  const loader = readRepositoryFile("lib/dashboard.ts");

  assert.match(source, /href\?: string/);
  assert.match(source, /item\.href \? \(/);
  assert.match(source, /<Link key=\{item\.title\} href=\{item\.href\}/);
  assert.match(dashboard, /Outbound delivered/);
  assert.match(dashboard, /snapshot\.deliveredRatePercent/);
  assert.match(dashboard, /href: "\/delivery-funnel"/);
  assert.match(loader, /deliveredRatePercent: number \| null/);
  assert.match(loader, /combineDeliveryCounts\(/);
  assert.match(loader, /deliveredRatePercent: hasOutbound \? deliveryFunnel\.deliveredRatePercent : null/);
});

test("delivery metrics come from exact aggregate counts, not a capped status fetch", () => {
  const loader = readRepositoryFile("lib/dashboard.ts");

  assert.match(loader, /countOutboundDeliveryStages\(client\)/);
  assert.doesNotMatch(loader, /\.select\("status"\)/);
  assert.match(loader, /failedSendsCount/);
});

test("dashboard analytics render contextual note text in a neutral color, not implying a trend", () => {
  const source = readRepositoryFile("components/dashboard/AnalyticsCards.tsx");

  assert.match(source, /<p className="text-zinc-400 text-sm mt-3 font-medium">/);
  assert.match(source, /\{item\.note\}/);
  assert.doesNotMatch(source, /text-green-400 text-sm/);
});

test("dashboard renders an honest inbox summary panel linked to the inbox", () => {
  const summarySource = readRepositoryFile("components/dashboard/InboxSummary.tsx");
  const dashboardSource = readRepositoryFile("components/dashboard/Dashboard.tsx");
  const dashboardModel = readRepositoryFile("lib/dashboard.ts");

  assert.match(summarySource, /pluralize\(openConversations, "open conversation"\)/);
  assert.match(summarySource, /pluralize\(pendingDrafts, "pending AI draft"\)/);
  assert.match(summarySource, /href="\/conversations"/);
  assert.match(dashboardSource, /<InboxSummary/);
  assert.match(dashboardSource, /openConversations=\{view\.openConversations\}/);
  assert.match(dashboardSource, /pendingDrafts=\{view\.pendingDrafts\}/);
  assert.match(dashboardModel, /openConversations: number/);
  assert.match(dashboardModel, /pendingDrafts: number/);
  assert.match(dashboardModel, /\.eq\("status", "draft_blocked"\)/);

  const quickActionsSource = readRepositoryFile("components/dashboard/QuickActions.tsx");
  assert.match(dashboardSource, /<QuickActions pendingDrafts=\{view\.pendingDrafts\} \/>/);
  assert.match(quickActionsSource, /title: "Review inbox"/);
  assert.match(quickActionsSource, /pendingDrafts > 0/);
  assert.match(quickActionsSource, /\{pendingDrafts\} pending/);
});

test("dashboard links failed-sends count to the retry queue", () => {
  const dashboardSource = readRepositoryFile("components/dashboard/Dashboard.tsx");

  assert.match(dashboardSource, /failedSendsCount/);
  assert.match(dashboardSource, /title: "Failed sends"/);
  assert.match(dashboardSource, /Review & retry/);
  assert.match(dashboardSource, /href: "\/failed-sends"/);
  assert.match(dashboardSource, /snapshot\.failedSendsCount > 0/);
});

test("conversations inbox annotates AI drafts with their recalled memory", () => {
  const page = readRepositoryFile("app/conversations/page.tsx");

  assert.match(page, /countPriorInboundTurns\(inbox\.messages, index\)/);
  assert.match(page, /isAiDraft = message\.direction === "outbound" && message\.status === "draft_blocked"/);
  assert.match(page, /Drafted against \{recalledTurns\} prior customer \{recalledTurns === 1 \? "turn" : "turns"\}/);
  assert.match(page, /Not sent — outbound is disabled/);
  assert.match(page, /priorInboundTurnsBefore\(inbox\.messages, index\)/);
  assert.match(page, /Show the \{draftTurns\.length\} source \{draftTurns\.length === 1 \? "turn" : "turns"\} this draft was based on/);
  assert.match(page, /<details/);
  assert.match(page, /AI draft\{inbox\.pendingDraftCounts\[item\.id\] === 1 \? "" : "s"\} pending/);
  assert.match(page, /pendingDraftCounts\[item\.id\] > 0/);
  assert.match(page, /conversationInboundCount = inbox\.messages\.filter/);
  assert.match(page, /selectedPendingDrafts = inbox\.selectedConversation/);
  assert.match(page, /pluralCount\(conversationInboundCount, "customer turn"\)/);
  assert.match(page, /\u0060 · \$\{selectedPendingDrafts\} AI draft\$\{selectedPendingDrafts === 1 \? "" : "s"\} pending\u0060/);
  assert.match(page, /explainMissingDraft\(\{/);
  assert.match(page, /missingDraftReasons/);
  assert.match(page, /Why no draft\?/);
  assert.match(page, /reason\.summary/);
});

test("conversations inbox can approve and send pending drafts when outbound is enabled", () => {
  const page = readRepositoryFile("app/conversations/page.tsx");
  const workflow = readRepositoryFile("lib/server/draftSender.ts");
  const route = readRepositoryFile("app/api/outbound/draft/route.ts");
  const button = readRepositoryFile("components/conversations/DraftSendButton.tsx");
  const migration = readRepositoryFile("supabase/migrations/20260905120000_outbound_sent_status.sql");
  const templateMigration = readRepositoryFile("supabase/migrations/20260905130000_outbound_template_name.sql");
  const auditMigration = readRepositoryFile("supabase/migrations/20260905140000_outbound_audit_trail.sql");
  const claimMigration = readRepositoryFile("supabase/migrations/20260911164532_outbound_atomic_claim_v1.sql");

  assert.match(page, /import DraftSendButton from "@\/components\/conversations\/DraftSendButton"/);
  assert.match(page, /import \{ isOutboundSendReady, parseOutboundConfig \} from "@\/lib\/outbound\/whatsappSender"/);
  assert.match(page, /isOutboundSendReady\(parseOutboundConfig\(\)\)/);
  assert.match(page, /\{outboundReady \? "Outbound enabled" : "Outbound disabled"\}/);
  assert.match(page, /approvalWindowOpen =/);
  assert.match(page, /isWithinServiceWindow\(lastInboundMessageAt\(inbox\.messages\)\)/);
  assert.match(page, /Approval window has closed — free-form sends are not allowed outside it/);
  assert.match(page, /<DraftSendButton messageId=\{message\.id\} windowOpen=\{approvalWindowOpen\} \/>/);
  assert.match(page, /Free-form window closes in /);
  assert.match(page, /windowRemainingMs === null \? "under a minute" : formatWindowRemaining\(windowRemainingMs\)/);
  assert.match(page, /serviceWindowRemainingMs\(/);
  assert.match(page, /Customer-service window closed — template sends only/);
  assert.match(page, /Opted out/);
  assert.match(page, /lastInboundAt \? \(\s*<span className="text-zinc-500">· last inbound \{formatDate\(lastInboundAt\)\}<\/span>\s*\)/);
  assert.match(page, /maskOpaqueId\(message\.wa_message_id\)/);
  assert.match(page, /parseConversationTriageFilter\(requestedFilter\)/);
  assert.match(page, /visibleConversations = inbox\.conversations\.filter/);
  assert.match(page, /triageFilter === "drafts"/);
  assert.match(page, /triageFilter === "flagged"/);
  assert.match(page, /TriageFilterChip/);
  assert.match(page, /\/conversations\?filter=\$\{filter\}`/);
  assert.match(page, /message\.status === "sent"/);
  assert.match(page, /message\.status === "delivered"/);
  assert.match(page, /message\.status === "read"/);
  assert.match(page, /message\.status === "failed"/);
  assert.match(page, /outboundStatusLabel\(message\.status\)/);
  assert.match(page, /message\.status === "failed" && outboundReady && approvalWindowOpen/);
  assert.match(page, /DraftSendButton messageId=\{message\.id\} windowOpen=\{approvalWindowOpen\} retry/);
  assert.match(page, /template &quot;\{message\.template_name\}&quot;/);
  assert.match(page, /free-form/);
  assert.match(page, /Review and approve this draft to send it/);

  assert.match(workflow, /service\s*\.from\("messages"\)\s*\.select\("\*"\)/);
  assert.match(workflow, /message\.status !== "draft_blocked"/);
  assert.match(workflow, /message\.direction !== "outbound"/);
  assert.match(workflow, /customer_opted_out_at/);
  assert.match(workflow, /automation_mode === "human"/);
  assert.match(workflow, /human_takeover_at/);
  assert.match(workflow, /isValidE164\(recipient\)/);
  assert.match(workflow, /isWithinServiceWindow\(lastInboundAt\)/);
  assert.match(workflow, /\.eq\("direction", "inbound"\)/);
  assert.match(workflow, /window_unverified/);
  assert.match(workflow, /validateTemplate\(/);
  assert.match(workflow, /invalid_template/);
  assert.match(workflow, /await sendTemplate\(/);
  assert.match(workflow, /templateName: expectedTemplateName/);
  assert.match(workflow, /isValidTemplateParams\(/);
  assert.match(workflow, /componentParams: templateParams/);
  assert.match(workflow, /waMessageId: sendOutcome\.wamid/);

  assert.match(route, /getAuthenticatedUser\(\)/);
  assert.match(route, /createSupabaseServiceClient\(\)/);
  assert.match(route, /isValidTemplateName\(/);
  assert.match(route, /isValidTemplateLanguage\(/);
  assert.match(route, /isValidTemplateParams\(/);
  assert.match(route, /sendApprovedDraft\(service, user\.id, messageId, \{/);
  assert.match(route, /templateName:/);
  assert.match(route, /templateParams:/);
  assert.match(route, /Not authenticated/);

  assert.match(button, /method: "POST"/);
  assert.match(button, /"\/api\/outbound\/draft"/);
  assert.match(button, /windowOpen/);
  assert.match(button, /router\.refresh\(\)/);
  assert.match(button, /Approve & send/);
  assert.match(button, /Send as template/);
  assert.match(button, /Send template/);
  assert.match(button, /preferTemplate: true/);
  assert.match(button, /onClick=\{\(\) => setShowTemplate/);
  assert.match(button, /aria-pressed=\{showTemplate\}/);
  assert.match(button, /Template name/);
  assert.match(button, /Params \(comma separated, max 10\)/);
  assert.match(button, /templateParams: template\.params/);
  assert.match(button, /retry \? "Retry send" : "Approve & send"/);
  assert.match(button, /retry \? "bg-amber-500/);
  assert.match(workflow, /preferTemplate/);
  assert.match(workflow, /windowClosed \|\| options\.preferTemplate/);

  assert.match(migration, /add constraint messages_status_check/);
  assert.match(migration, /'received', 'delivered', 'read', 'failed', 'draft_blocked', 'sent'/);

  assert.match(templateMigration, /add column if not exists template_name text/);

  assert.match(auditMigration, /'ai_employee', 'workspace', 'integration', 'message', 'issue_report'/);
  assert.match(auditMigration, /after update of status on public\.messages/);
  assert.match(auditMigration, /'outbound_message_sent'/);

  assert.match(claimMigration, /create or replace function public\.claim_outbound_message_send/);
  assert.match(claimMigration, /send_claim_token is null/);
  assert.match(claimMigration, /create or replace function public\.finalize_outbound_message_send/);
  assert.match(claimMigration, /status = 'sent'/);
  assert.match(claimMigration, /wa_message_id = p_wa_message_id/);
  assert.match(claimMigration, /send_claim_token = p_claim_token/);
  assert.match(claimMigration, /create or replace function public\.release_outbound_message_send/);
  assert.match(claimMigration, /revoke all on function public\.claim_outbound_message_send/);
  assert.match(claimMigration, /grant execute on function public\.claim_outbound_message_send\(uuid, uuid\)\s*\n\s*to service_role/);
});

test("settings outbound readiness page surfaces secret-free requirement checks", () => {
  const page = readRepositoryFile("app/settings/outbound/page.tsx");
  const sidebar = readRepositoryFile("components/dashboard/Sidebar.tsx");
  const helper = readRepositoryFile("lib/outbound/whatsappSender.ts");

  assert.match(page, /describeOutboundReadiness\(config\)/);
  assert.match(page, /parseOutboundConfig\(\)/);
  assert.match(page, /isOutboundSendReady\(config\)/);
  assert.match(page, /Secret-free status of the WhatsApp outbound pipeline/);
  assert.match(page, /item\.ready \? "OK" : "Needs action"/);
  assert.match(page, /never displayed|never shown/);
  assert.match(sidebar, /Outbound readiness/);
  assert.match(sidebar, /"\/settings\/outbound"/);
  assert.match(helper, /describeOutboundReadiness\(config: OutboundSenderConfig\)/);
  assert.match(helper, /accessToken\.length > 0/);
  assert.match(helper, /phoneNumberId\.length > 0/);
});

test("settings inbound readiness page surfaces secret-free webhook checks", () => {
  const page = readRepositoryFile("app/settings/inbound/page.tsx");
  const sidebar = readRepositoryFile("components/dashboard/Sidebar.tsx");
  const helper = readRepositoryFile("lib/inboundReadiness.ts");

  assert.match(page, /describeInboundReadiness\(\)/);
  assert.match(page, /isInboundReady\(state\)/);
  assert.match(page, /Secret-free status of the WhatsApp inbound webhook pipeline/);
  assert.match(page, /item\.ready \? "OK" : "Needs action"/);
  assert.match(page, /describeInboundWebhookUrl\(baseUrl\)/);
  assert.match(page, /No secret values are ever shown/);
  assert.match(sidebar, /Inbound readiness/);
  assert.match(sidebar, /"\/settings\/inbound"/);
  assert.match(helper, /describeInboundReadiness\(/);
  assert.match(helper, /api\/whatsapp\/webhook/);
  assert.match(helper, /WHATSAPP_VERIFY_TOKEN/);
  assert.match(helper, /WHATSAPP_APP_SECRET/);
  assert.match(helper, /SUPABASE_SERVICE_ROLE_KEY/);
  assert.match(helper, /items\.every\(\(item\) => item\.ready\)/);
});

test("webhook ledger fails closed until events are workspace-scoped", () => {
  const page = readRepositoryFile("app/settings/webhook-ledger/page.tsx");
  const sidebar = readRepositoryFile("components/dashboard/Sidebar.tsx");
  const helper = readRepositoryFile("lib/webhookLedger.ts");
  const route = readRepositoryFile("app/api/ops/webhook-events/route.ts");

  assert.match(page, /parseWebhookStatusFilter\(status\)/);
  assert.match(page, /fetch\(`\/api\/ops\/webhook-events/);
  assert.match(page, /webhookStatusLabel\(event\.status\)/);
  assert.match(page, /maskWhatsAppId\(event\.from_wa_id\)/);
  assert.match(page, /Durable inbound events for this deployment/);
  assert.match(sidebar, /Webhook ledger/);
  assert.match(sidebar, /"\/settings\/webhook-ledger"/);
  assert.match(helper, /parseWebhookStatusFilter\(/);
  assert.match(helper, /from\("webhook_events"\)/);
  assert.match(helper, /order\("received_at", \{ ascending: false \}\)/);
  assert.match(route, /getAuthenticatedUser\(\)/);
  assert.match(route, /workspace scoping is being hardened/);
  assert.doesNotMatch(route, /createSupabaseServiceClient/);
  assert.doesNotMatch(route, /listWebhookEvents/);
});

test("outbound history page lists owner-scoped sent messages with status filters", () => {
  const page = readRepositoryFile("app/outbound-history/page.tsx");
  const sidebar = readRepositoryFile("components/dashboard/Sidebar.tsx");
  const helper = readRepositoryFile("lib/outboundHistory.ts");

  assert.match(page, /parseOutboundStatusFilter\(status\)/);
  assert.match(page, /listOutboundHistory\(supabase, filter, templateFilter\)/);
  assert.match(page, /previewBody\(record\.body\)/);
  assert.match(page, /outboundStatusLabel\(record\.status\)/);
  assert.match(page, /maskOpaqueId\(record\.wa_message_id\)/);
  assert.match(page, /Scoped to your account; sender ids are masked/);
  assert.match(sidebar, /Outbound history/);
  assert.match(sidebar, /"\/outbound-history"/);
  assert.match(helper, /from\("messages"\)/);
  assert.match(helper, /eq\("direction", "outbound"\)/);
  assert.match(helper, /order\("created_at", \{ ascending: false \}\)/);
  assert.match(helper, /previewBody\(body: string, maxChars = 96\)/);
});

test("outbound history page filters by send type and preserves both params", () => {
  const page = readRepositoryFile("app/outbound-history/page.tsx");
  const helper = readRepositoryFile("lib/outboundHistory.ts");

  assert.match(page, /parseOutboundTemplateFilter\(template\)/);
  assert.match(page, /TEMPLATE_FILTERS/);
  assert.match(page, /buildHref\(item, templateFilter\)/);
  assert.match(page, /buildHref\(filter, item\)/);
  assert.match(page, /Free-form only/);
  assert.match(page, /Template sends/);
  assert.match(page, /Filter outbound messages by send type/);
  assert.match(helper, /parseOutboundTemplateFilter\(value: unknown\)/);
  assert.match(helper, /templateFilter === "template"/);
  assert.match(helper, /\.not\("template_name", "is", null\)/);
  assert.match(helper, /templateFilter === "freeform"/);
  assert.match(helper, /\.is\("template_name", null\)/);
});

test("delivery funnel page reports outbound delivery rates from the message store", () => {
  const page = readRepositoryFile("app/delivery-funnel/page.tsx");
  const sidebar = readRepositoryFile("components/dashboard/Sidebar.tsx");
  const helper = readRepositoryFile("lib/deliveryFunnel.ts");

  assert.match(page, /getDeliveryFunnel\(supabase\)/);
  assert.match(page, /funnel\.deliveredRatePercent/);
  assert.match(page, /funnel\.readRatePercent/);
  assert.match(page, /funnel\.failedRatePercent/);
  assert.match(page, /deliveryStageLabel\(stage\)/);
  assert.match(page, /Rates are exact over all of this account&apos;s outbound messages/);
  assert.match(sidebar, /Delivery funnel/);
  assert.match(sidebar, /"\/delivery-funnel"/);
  assert.match(helper, /computeDeliveryFunnel\(/);
  assert.match(helper, /combineDeliveryCounts\(/);
  assert.match(helper, /countOutboundDeliveryStages\(/);
  assert.match(helper, /\.from\("messages"\)/);
  assert.match(helper, /\.select\("status", \{ count: "exact", head: true \}\)/);
  assert.match(helper, /eq\("direction", "outbound"\)/);
  assert.match(helper, /eq\("status", status\)/);
  assert.doesNotMatch(helper, /\.limit\(/);
  assert.doesNotMatch(helper, /\.order\(/);
  assert.match(helper, /deliveredRatePercent/);
});

test("pending approvals page surfaces the AI draft work queue", () => {
  const page = readRepositoryFile("app/pending-approvals/page.tsx");
  const sidebar = readRepositoryFile("components/dashboard/Sidebar.tsx");
  const helper = readRepositoryFile("lib/pendingApprovals.ts");

  assert.match(page, /listPendingApprovals\(supabase, outboundReady\)/);
  assert.match(page, /DraftSendButton messageId=\{approval\.id\}/);
  assert.match(page, /maskWhatsAppId\(approval\.customer_wa_id\)/);
  assert.match(page, /previewBody\(approval\.body\)/);
  assert.match(page, /approval\.windowOpen \? "Window open" : "Window closed"/);
  assert.match(page, /Outbound sending is disabled in this deployment/);
  assert.match(page, /list\.total/);
  assert.match(page, /list\.truncated/);
  assert.match(page, /showing the newest \$\{list\.approvals\.length\}/);
  assert.match(sidebar, /Pending approvals/);
  assert.match(sidebar, /"\/pending-approvals"/);
  assert.match(helper, /PENDING_APPROVALS_LIMIT = 500/);
  assert.match(helper, /eq\("direction", "outbound"\)/);
  assert.match(helper, /eq\("status", "draft_blocked"\)/);
  assert.match(helper, /count: "exact", head: true/);
  assert.match(helper, /\.limit\(PENDING_APPROVALS_LIMIT\)/);
  assert.match(helper, /\.in\("id", conversationIds\)/);
  assert.match(helper, /\.gte\("created_at", inboundScanFrom\)/);
  assert.match(helper, /isWithinServiceWindow\(last_inbound_at, now\)/);
  assert.match(helper, /conversation_id,created_at/);
  assert.match(helper, /truncated: approvals\.length < total/);
});

test("failed sends page surfaces a retryable outbound failure queue", () => {
  const page = readRepositoryFile("app/failed-sends/page.tsx");
  const sidebar = readRepositoryFile("components/dashboard/Sidebar.tsx");
  const helper = readRepositoryFile("lib/failedSends.ts");

  assert.match(page, /listFailedSends\(supabase, outboundReady\)/);
  assert.match(page, /DraftSendButton messageId=\{send\.id\} windowOpen=\{send\.windowOpen\} retry/);
  assert.match(page, /maskWhatsAppId\(send\.customer_wa_id\)/);
  assert.match(page, /previewBody\(send\.body\)/);
  assert.match(page, /send\.windowOpen \? "Window open" : "Window closed"/);
  assert.match(page, /send\.optedOut \? \(/);
  assert.match(page, /Opted out/);
  assert.match(page, /This customer has opted out, so this send can&apos;t be retried\./);
  assert.match(page, /Template-based sends can&apos;t be auto-retried/);
  assert.match(page, /approve a fresh template send instead/);
  assert.match(page, /\{retryableCount\} retryable/);
  assert.match(page, /queues\.truncated/);
  assert.match(page, /queues\.total/);
  assert.match(page, /showing the newest \$\{queues\.sends\.length\}/);
  assert.match(sidebar, /Failed sends/);
  assert.match(sidebar, /"\/failed-sends"/);
  assert.match(helper, /export async function listFailedSends/);
  assert.match(helper, /eq\("status", "failed"\)/);
  assert.match(helper, /isWithinServiceWindow\(last_inbound_at, now\)/);
  assert.match(helper, /optedOut: boolean/);
  assert.match(helper, /retryable: windowOpen && !send\.template_name && !optedOut/);
  assert.match(helper, /customer_opted_out_at/);
  assert.match(helper, /conversationIds\.length > 0/);
  assert.match(helper, /\.in\("id", conversationIds\)/);
  assert.match(helper, /count: "exact", head: true/);
  assert.match(helper, /total: countResult\.count \?\? data\.length/);
  assert.match(helper, /truncated: data\.length < \(countResult\.count \?\? data\.length\)/);
});

test("failed sends page can batch-retry the retryable queue through the guarded sender", () => {
  const page = readRepositoryFile("app/failed-sends/page.tsx");
  const retryHelper = readRepositoryFile("lib/retryFailedSends.ts");
  const route = readRepositoryFile("app/api/failed-sends/retry/route.ts");
  const button = readRepositoryFile("components/failed-sends/RetryAllButton.tsx");

  assert.match(page, /import RetryAllButton from "@\/components\/failed-sends\/RetryAllButton"/);
  assert.match(page, /<RetryAllButton retryableCount=\{retryableCount\} \/>/);

  assert.match(retryHelper, /import \{ listFailedSends \} from "\.\/failedSends\.ts"/);
  assert.match(retryHelper, /sendApprovedDraft\(/);
  assert.match(retryHelper, /send\.retryable/);
  assert.match(retryHelper, /allowed\.has\(send\.id\)/);
  assert.match(retryHelper, /queued: outcome\.ok/);
  assert.match(retryHelper, /reason: outcome\.ok \? undefined : outcome\.message/);
  assert.match(retryHelper, /export function isValidMessageIdList/);
  assert.match(retryHelper, /MAX_BATCH_MESSAGE_IDS/);

  assert.match(route, /getAuthenticatedUser\(\)/);
  assert.match(route, /isValidMessageIdList\(/);
  assert.match(route, /createSupabaseServiceClient\(\)/);
  assert.match(route, /retryFailedSends\(\s*service,\s*user\.id,/);
  assert.match(route, /isOutboundSendReady\(parseOutboundConfig\(\)\)/);
  assert.match(route, /Not authenticated/);
  assert.match(route, /summary: \{ queued, skipped \}/);

  assert.match(button, /"use client"/);
  assert.match(button, /"\/api\/failed-sends\/retry"/);
  assert.match(button, /method: "POST"/);
  assert.match(button, /Retry \$\{retryableCount\} retryable/);
  assert.match(button, /disabled=\{pending \|\| retryableCount === 0\}/);
  assert.match(button, /router\.refresh\(\)/);
});

test("failed receipts record why Meta rejected the send and the queue surfaces it", () => {
  const events = readRepositoryFile("lib/whatsappEvents.ts");
  const ingest = readRepositoryFile("lib/whatsappIngest.ts");
  const helper = readRepositoryFile("lib/failedSends.ts");
  const page = readRepositoryFile("app/failed-sends/page.tsx");
  const migration = readRepositoryFile("supabase/migrations/20260907100000_outbound_failure_reason.sql");

  assert.match(events, /export interface WhatsAppStatusError/);
  assert.match(events, /errors\?: WhatsAppStatusError\[\]/);
  assert.match(events, /parseStatusErrors\(record\)/);
  assert.match(events, /error_data/);
  assert.match(events, /export function formatStatusFailureReason/);
  assert.match(events, /error\.details \|\| error\.message \|\| error\.title/);

  assert.match(ingest, /if \(event\.status === "failed"\)/);
  assert.match(ingest, /updatePayload\.failure_reason = formatStatusFailureReason\(event\.errors\)/);

  assert.match(helper, /failure_reason: string \| null/);
  assert.match(helper, /typeof send\.failure_reason === "string" \? send\.failure_reason : null/);

  assert.match(page, /Why Meta did not accept it: \{send\.failure_reason\}/);
  assert.match(page, /send\.failure_reason \? \(/);

  assert.match(migration, /add column if not exists failure_reason text/);
  assert.match(migration, /messages_failure_reason_length/);
  assert.match(migration, /char_length\(failure_reason\) between 1 and 400/);
});

test("failed outbound messages show why Meta rejected them in the conversation inbox", () => {
  const inboxModel = readRepositoryFile("lib/conversations.ts");
  const inboxPage = readRepositoryFile("app/conversations/page.tsx");

  assert.match(inboxModel, /failure_reason: string \| null/);
  assert.match(inboxModel, /getConversationInbox/);

  assert.match(inboxPage, /message\.status === "failed" && message\.failure_reason/);
  assert.match(inboxPage, /message\.failure_reason/);
  assert.ok(
    /Why Meta did not accept this message/.test(inboxPage),
    "the inbox chip must explain the reason to the operator",
  );
});

test("failed-sends queries bound the inbound scan to the window and cap the list", () => {
  const helper = readRepositoryFile("lib/failedSends.ts");
  const retry = readRepositoryFile("lib/retryFailedSends.ts");

  assert.match(helper, /DEFAULT_FAILED_SENDS_LIMIT = 200/);
  assert.match(helper, /INBOUND_WINDOW_SCAN_MS/);
  assert.match(helper, /\.limit\(effectiveLimit\)/);
  assert.match(helper, /\.gte\("created_at", inboundScanFrom\)/);
  assert.match(helper, /new Date\(now\.getTime\(\) - INBOUND_WINDOW_SCAN_MS\)/);

  assert.match(retry, /RETRY_SCAN_LIMIT = 1_000/);
  assert.match(retry, /listFailedSends\(service, outboundReady, options\.now \?\? new Date\(\), RETRY_SCAN_LIMIT\)/);
});

test("conversations inbox bounds the list and thread and deep-links beyond the cap by id", () => {
  const helper = readRepositoryFile("lib/conversations.ts");

  assert.match(helper, /CONVERSATIONS_LIST_LIMIT = 200/);
  assert.match(helper, /INBOX_MESSAGES_LIMIT = 300/);
  assert.match(helper, /\.limit\(CONVERSATIONS_LIST_LIMIT\)/);
  assert.match(helper, /\.limit\(INBOX_MESSAGES_LIMIT\)/);
  assert.match(helper, /order\("last_message_at", \{ ascending: false \}\)/);
  assert.match(helper, /order\("created_at", \{ ascending: false \}\)/);
  assert.match(helper, /\.reverse\(\)/);
  assert.match(helper, /\.eq\("id", requestedConversationId\)\r?\n\s*\.maybeSingle\(\)/);
  assert.match(helper, /conversations\.push\(selectedConversation\)/);
  assert.match(helper, /count: "exact", head: true/);
  assert.match(helper, /countResult\.count \?\? listedConversations/);
  assert.match(helper, /conversationsTruncated: listedConversations < totalConversations/);
  assert.match(helper, /messageCountResult\.count \?\? threadMessages\.length/);
  assert.match(helper, /messagesTruncated: threadMessages\.length < totalMessages/);
});

test("opted-out customers page shows honored opt-outs read-only", () => {
  const page = readRepositoryFile("app/opted-out/page.tsx");
  const sidebar = readRepositoryFile("components/dashboard/Sidebar.tsx");
  const helper = readRepositoryFile("lib/optedOutCustomers.ts");

  assert.match(page, /listOptedOutCustomers\(supabase\)/);
  assert.match(page, /maskWhatsAppId\(customer\.customer_wa_id\)/);
  assert.match(page, /optOutSourceLabel\(customer\.customer_opt_out_source\)/);
  assert.match(page, /read-only and cannot be cleared/);
  assert.match(page, /customers\.total/);
  assert.match(page, /customers\.truncated/);
  assert.match(sidebar, /Opted-out customers/);
  assert.match(sidebar, /"\/opted-out"/);
  assert.match(helper, /not\("customer_opted_out_at", "is", null\)/);
  assert.match(helper, /optOutSourceLabel\(/);
  assert.match(helper, /count: "exact", head: true/);
  assert.match(helper, /OPTED_OUT_LIST_LIMIT = 200/);
  assert.match(helper, /\.limit\(OPTED_OUT_LIST_LIMIT\)/);
  assert.match(helper, /truncated: customers\.length < total/);
});

test("notifications route renders the derived feed with priority tones", () => {
  const page = readRepositoryFile("app/notifications/page.tsx");
  const sidebar = readRepositoryFile("components/dashboard/Sidebar.tsx");
  const feed = readRepositoryFile("lib/notifications.ts");

  assert.match(page, /getNotifications\(client\)/);
  assert.match(page, /NotificationRow key=\{item\.id\}/);
  assert.match(page, /TONE_CLASS\[item\.tone\]/);
  assert.match(page, /You&apos;re all caught up/);
  assert.match(page, /href=\{item\.href\}/);
  assert.match(feed, /pending-drafts/);
  assert.match(feed, /open-conversations/);
  assert.match(feed, /unlinked-employees/);
  assert.match(feed, /"\/conversations"/);
  assert.match(sidebar, /"\/notifications"/);
});

test("conversations inbox sidebar pluralizes pending AI draft badges", () => {
  const page = readRepositoryFile("app/conversations/page.tsx");

  assert.match(page, /AI draft\{inbox\.pendingDraftCounts\[item\.id\] === 1 \? "" : "s"\} pending/);
  assert.match(page, /pendingDraftCounts\[item\.id\] === 1 \? "" : "s"/);
});

test("conversations inbox supports customer-number search alongside triage filters", () => {
  const page = readRepositoryFile("app/conversations/page.tsx");
  const helper = readRepositoryFile("lib/conversations.ts");

  assert.match(page, /parseCustomerSearchValue\(q\)/);
  assert.match(page, /customerWaIdMatches\(item\.customer_wa_id, customerQuery\)/);
  assert.match(page, /getConversationInbox\(supabase, requestedConversationId, customerQuery\)/);
  assert.match(page, /type="search"/);
  assert.match(page, /name="q"/);
  assert.match(page, /role="search"/);
  assert.match(page, /action="\/conversations"/);
  assert.match(helper, /parseCustomerSearchValue\(value: unknown\)/);
  assert.match(helper, /customerWaIdMatches\(/);
  assert.match(helper, /replace\(\/\\D\/g, ""\)/);
  assert.match(helper, /\.ilike\("customer_wa_id", `%\$\{customerSearch\}%`\)/);
  assert.match(helper, /customerSearch\?: string \| null/);
});

test("conversations empty inbox shows an actionable path to channel setup", () => {
  const page = readRepositoryFile("app/conversations/page.tsx");

  assert.match(page, /No conversations yet/);
  assert.match(page, /Open AI Employees to set up a channel/);
  assert.match(page, /href="\/ai-employees"/);
  assert.match(page, /linked WhatsApp channel with a completed webhook setup/);
});

test("AI employee cards expose WhatsApp channel-linked readiness", () => {
  const listPage = readRepositoryFile("app/ai-employees/page.tsx");
  const list = readRepositoryFile("components/ai/AIEmployeeList.tsx");
  const card = readRepositoryFile("components/ai/AIEmployeeCard.tsx");

  assert.match(listPage, /listWhatsAppChannels/);
  assert.match(listPage, /channelLinkedById/);
  assert.match(listPage, /channel\.ai_employee_id/);
  assert.match(listPage, /readinessById/);
  assert.match(listPage, /buildActivationChecklist/);
  assert.match(
    listPage,
    /<AIEmployeeList\s+employees=\{employees\}\s+channelLinkedById=\{channelLinkedById\}\s+readinessById=\{readinessById\}\s+readinessTotal=\{readinessTotal\}\s*\/>/,
  );
  assert.match(list, /channelLinkedById\?:\s*Record<string, boolean>/);
  assert.match(list, /readinessById\?:\s*Record<string, number>/);
  assert.match(list, /readinessTotal\?:\s*number/);
  assert.match(list, /channelLinked=\{channelLinkedById\[employee\.id\] \?\? false\}/);
  assert.match(list, /readinessCount=\{readinessById\[employee\.id\] \?\? 0\}/);
  assert.match(card, /channelLinked: boolean/);
  assert.match(card, /readinessCount: number/);
  assert.match(card, /readinessTotal: number/);
  assert.match(card, /WhatsApp ready/);
  assert.match(card, /No channel linked/);
  assert.match(card, /\{channelLinked \? "success" : "warning"\}/);
  assert.match(card, /Activation readiness/);
  assert.match(card, /\{readinessCount\}\/\{readinessTotal\} requirements/);
});

test("AI employee detail page surfaces an activation readiness summary", () => {
  const detailPage = readRepositoryFile("app/ai-employees/[id]/page.tsx");

  assert.match(detailPage, /buildActivationChecklist/);
  assert.match(detailPage, /isActivationReady/);
  assert.match(detailPage, /let readyCount = 0/);
  assert.match(detailPage, /readyTotal = checks\.length/);
  assert.match(detailPage, /readyCount = checks\.filter\(\(check\) => check\.ready\)\.length/);
  assert.match(detailPage, /const channelLinked =/);
  assert.match(detailPage, /channels\.some\(\(channel\) => channel\.ai_employee_id === employee\?\.id\)/);
  assert.match(detailPage, /Activation readiness/);
  assert.match(detailPage, /\{readyCount\}/);
  assert.match(detailPage, /\{readyTotal\}/);
  assert.match(detailPage, /<DeployAI employee=\{employee\} channelLinked=\{channelLinked\}/);
});

test("audit trail renders a contextual detail per event", () => {
  const trail = readRepositoryFile("components/ai/AuditTrail.tsx");
  const events = readRepositoryFile("lib/auditEvents.ts");

  assert.match(trail, /auditEventDetail/);
  assert.match(trail, /\{auditEventDetail\(event\)\}/);
  assert.match(events, /export function auditEventDetail/);
});

test("workspace audit log supports entity filtering and is reachable from the sidebar", () => {
  const page = readRepositoryFile("app/settings/audit/page.tsx");
  const events = readRepositoryFile("lib/auditEvents.ts");
  const sidebar = readRepositoryFile("components/dashboard/Sidebar.tsx");

  assert.match(page, /listWorkspaceAuditEvents\(client, \{ entityType: entityFilter, limit: 50 \}\)/);
  assert.match(page, /parseAuditEntityFilter\(entity\)/);
  assert.match(page, /<FilterChip/);
  assert.match(page, /AUDIT_ENTITY_TYPES\.map/);
  assert.match(page, /entityTypeLabel\(type\)/);
  assert.match(page, /href=\{`\/settings\/audit\?entity=\$\{type\}`\}/);
  assert.match(page, /Audit log/);
  assert.match(page, /entityTypeLabel\(entityFilter\)/);
  assert.match(page, /All events/);

  assert.match(events, /export async function listWorkspaceAuditEvents/);
  assert.match(events, /export function parseAuditEntityFilter/);
  assert.match(events, /export function entityTypeLabel/);
  assert.match(events, /AUDIT_ENTITY_TYPES/);
  assert.match(events, /entity_type: "ai_employee" \| "workspace" \| "integration" \| "message"/);
  assert.match(events, /outbound_message_sent: "Message sent"/);
  assert.match(events, /A human-approved outbound message was sent/);

  assert.match(sidebar, /href: "\/settings\/audit"/);
  assert.match(sidebar, /name: "Audit log"/);
});

test("conversation inbox sidebar surfaces per-conversation safety indicators", () => {
  const page = readRepositoryFile("app/conversations/page.tsx");
  const conversations = readRepositoryFile("lib/conversations.ts");

  assert.match(conversations, /export function conversationSafetyIndicator/);
  assert.match(page, /conversationSafetyIndicator/);
  assert.match(page, /customer_opted_out_at: item\.customer_opted_out_at/);
  assert.match(page, /automation_mode: item\.automation_mode/);
  assert.match(page, /human_takeover_at: item\.human_takeover_at/);
  assert.match(page, /ai_employee_id: item\.ai_employee_id/);
  assert.match(page, /\{safety\.label\}/);
});

test("knowledge base card surfaces a reference-completeness indicator", () => {
  const card = readRepositoryFile("components/ai/KnowledgeBase.tsx");
  const lib = readRepositoryFile("lib/aiEmployees.ts");

  assert.match(card, /knowledgeSourceCount/);
  assert.match(card, /KNOWLEDGE_FIELDS/);
  assert.match(card, /References saved/);
  assert.match(card, /\{filledCount\}\/\{sourceTotal\} filled/);
  assert.match(card, /KNOWLEDGE_FIELDS\.map/);
  assert.match(lib, /export function knowledgeSourceCount/);
  assert.match(lib, /export const KNOWLEDGE_FIELDS/);
});

test("general settings card surfaces an identity completeness meter", () => {
  const card = readRepositoryFile("components/ai/GeneralSettings.tsx");
  const lib = readRepositoryFile("lib/aiEmployees.ts");

  assert.match(card, /identityFieldCompleteness/);
  assert.match(card, /IDENTITY_FIELDS/);
  assert.match(card, /Identity fields/);
  assert.match(card, /\{identity\.filled\}\/\{identityTotal\} complete/);
  assert.match(card, /IDENTITY_FIELDS\.map/);
  assert.match(lib, /export function identityFieldCompleteness/);
  assert.match(lib, /export const IDENTITY_FIELDS/);
});

test("voice settings card surfaces a voice preferences completeness meter", () => {
  const card = readRepositoryFile("components/ai/VoiceSettings.tsx");
  const lib = readRepositoryFile("lib/aiEmployees.ts");

  assert.match(card, /voiceFieldCompleteness/);
  assert.match(card, /VOICE_FIELDS/);
  assert.match(card, /Voice preferences/);
  assert.match(card, /\{voiceFields\.filled\}\/\{voiceTotal\} complete/);
  assert.match(card, /VOICE_FIELDS\.map/);
  assert.match(lib, /export function voiceFieldCompleteness/);
  assert.match(lib, /export const VOICE_FIELDS/);
});

test("phone setup card surfaces a phone metadata completeness meter", () => {
  const card = readRepositoryFile("components/ai/PhoneSetup.tsx");
  const lib = readRepositoryFile("lib/aiEmployees.ts");

  assert.match(card, /phoneFieldCompleteness/);
  assert.match(card, /PHONE_FIELDS/);
  assert.match(card, /Phone metadata/);
  assert.match(card, /\{phoneFields\.filled\}\/\{phoneTotal\} complete/);
  assert.match(card, /PHONE_FIELDS\.map/);
  assert.match(lib, /export function phoneFieldCompleteness/);
  assert.match(lib, /export const PHONE_FIELDS/);
});

test("new employee form surfaces a live required-details indicator", () => {
  const form = readRepositoryFile("components/ai/NewAIEmployeeForm.tsx");

  assert.match(form, /Required details complete/);
  assert.match(form, /name\.trim\(\)\.length > 0 && business\.trim\(\)\.length > 0/);
  assert.match(form, /Fill in the AI Employee name and business name/);
});

test("lifecycle controls explain why moving to Active is locked", () => {
  const card = readRepositoryFile("components/ai/LifecycleControls.tsx");

  assert.match(card, /Moving to Active is locked/);
  assert.match(card, /lockReason/);
  assert.match(card, /activation requirement shows verified evidence/);
  assert.match(card, /includes\("Active"\) && !activationReady/);
});

test("detail page readiness banner lists remaining activation requirements", () => {
  const page = readRepositoryFile("app/ai-employees/[id]/page.tsx");

  assert.match(page, /unmetLabels/);
  assert.match(page, /unmetLabels\.join\(", "\)/);
  assert.match(page, /Remaining:/);
  assert.match(page, /!allReady && unmetLabels\.length > 0/);
});

test("conversation thread surfaces a danger banner for flagged safety states", () => {
  const page = readRepositoryFile("app/conversations/page.tsx");

  assert.match(page, /selectedSafety/);
  assert.match(page, /selectedSafety\.tone === "danger"/);
  assert.match(page, /Safety flagged\./);
  assert.match(page, /not eligible for AI drafting/);
});

test("version history shows language/voice and phone/country snapshot fields", () => {
  const card = readRepositoryFile("components/ai/EmployeeVersionHistory.tsx");

  assert.match(card, /Language & voice/);
  assert.match(card, /version\.snapshot\.language, version\.snapshot\.voice/);
  assert.match(card, /Phone & country/);
  assert.match(card, /version\.snapshot\.phone, version\.snapshot\.country/);
});

test("version history page surfaces the retained snapshot ceiling honestly", () => {
  const page = readRepositoryFile("app/ai-employees/[id]/versions/page.tsx");

  assert.match(page, /listEmployeeVersions\(supabase, id, 50\)/);
  assert.match(page, /Review up to 50 automatically retained settings snapshots/);
});

test("quick actions include a review AI Employees tile", () => {
  const actions = readRepositoryFile("components/dashboard/QuickActions.tsx");

  assert.match(actions, /Review AI Employees/);
  assert.match(actions, /href: "\/ai-employees"/);
});

test("recent activity surfaces a category badge for each activity type", () => {
  const activity = readRepositoryFile("components/dashboard/RecentActivity.tsx");

  assert.match(activity, /General/);
  assert.match(activity, /Call/);
  assert.match(activity, /Appointment/);
  assert.match(activity, /WhatsApp/);
  assert.match(activity, /activity\.category/);
  assert.match(activity, /rounded-xl border border-zinc-800 bg-zinc-900 p-4/);
  assert.match(activity, /No activity yet\. Your first logged change will appear here\./);
});

test("top navbar includes an AI Employees shortcut", () => {
  const nav = readRepositoryFile("components/dashboard/Navbar.tsx");

  assert.match(nav, /AI Employees/);
  assert.match(nav, /href="\/ai-employees"/);
});

test("navbar shortcuts announce the current page via aria-current", () => {
  const nav = readRepositoryFile("components/dashboard/Navbar.tsx");

  assert.match(nav, /usePathname/);
  assert.match(nav, /aria-current=\{isActive\("\/(dashboard|conversations|ai-employees|settings\/team)"\) \? "page" : undefined\}/g);
});

test("employee card maps lifecycle states to sensible badge colors", () => {
  const card = readRepositoryFile("components/ai/AIEmployeeCard.tsx");

  assert.match(card, /lifecycleBadgeVariant/);
  assert.match(card, /"Draft" \|\| lifecycleStatus === "Paused"/);
  assert.match(card, /"success"/);
  assert.match(card, /"warning"/);
  assert.match(card, /"info"/);
});

test("knowledge source review flags overdue reviews", () => {
  const source = readRepositoryFile("components/ai/KnowledgeSourceRegistry.tsx");

  assert.match(source, /review is now overdue/);
  assert.match(source, /new Date\(source\.review_due_at!\) < new Date\(\)/);
});

test("workspace roles expose human-readable descriptions and read-only guidance", () => {
  const workspace = readRepositoryFile("lib/workspaces.ts");
  const teamRole = readRepositoryFile("components/team/TeamMemberRole.tsx");

  assert.match(workspace, /workspaceRoleDescription/);
  assert.match(workspace, /"owner"/);
  assert.match(workspace, /"viewer"/);
  assert.match(teamRole, /workspaceRoleDescription\(selectedRole\)/);
  assert.match(teamRole, /Viewer access is read-only\./);
});

test("success rate card explains missing data instead of a cryptic dash", () => {
  const page = readRepositoryFile("components/dashboard/Dashboard.tsx");

  assert.match(page, /No recorded calls in the last 7 days/);
  assert.match(page, /successRatePercent === null/);
});

test("issue report form mirrors the description counter for the title", () => {
  const panel = readRepositoryFile("components/issues/IssueReportingPanel.tsx");

  assert.match(panel, /title\.length\}\/\{ISSUE_REPORT_TITLE_MAX_LENGTH\} title characters/);
  assert.match(panel, /description\.length\}\/\{ISSUE_REPORT_DESCRIPTION_MAX_LENGTH\} description characters/);
});

test("issue report list exposes a guarded self-service delete action", () => {
  const panel = readRepositoryFile("components/issues/IssueReportingPanel.tsx");

  assert.match(panel, /deleteIssueReport\(client, report\.id\)/);
  assert.match(panel, /window\.confirm\("Delete this issue report/);
  assert.match(panel, />Delete report</);
  assert.match(panel, /current\.filter\(\(item\) => item\.id !== result\.data!\.id\)/);
});

test("structured knowledge content field shows a live character counter", () => {
  const manager = readRepositoryFile("components/ai/StructuredKnowledgeManager.tsx");

  assert.match(manager, /value\.content\.length\}\/\{KNOWLEDGE_CONTENT_MAX_LENGTH\} content characters/);
});

test("inbox summary shows a clean empty state when there are no conversations or drafts", () => {
  const summary = readRepositoryFile("components/dashboard/InboxSummary.tsx");

  assert.match(summary, /openConversations === 0 && pendingDrafts === 0/);
  assert.match(summary, /No recorded conversations yet\. Inbound WhatsApp messages will appear here when delivered\./);
});

test("recent calls show status as the same pill style as upcoming appointments", () => {
  const calls = readRepositoryFile("components/dashboard/RecentCalls.tsx");
  const appointments = readRepositoryFile("components/dashboard/AppointmentsTable.tsx");

  assert.match(calls, /px-3 py-1 rounded-full text-sm font-medium/);
  assert.match(calls, /bg-green-500\/20 text-green-400/);
  assert.match(appointments, /bg-green-500\/20 text-green-400/);
});

test("byte-sized counts in knowledge source metadata use a singular label for one byte", () => {
  const sources = readRepositoryFile("components/ai/KnowledgeSourceRegistry.tsx");

  assert.match(sources, /value === 1 \? "byte" : "bytes"/);
});

test("interactive buttons outside forms declare an explicit button type", () => {
  const onboarding = readRepositoryFile("components/onboarding/OnboardingUI.tsx");
  const header = readRepositoryFile("components/dashboard/DashboardHeader.tsx");
  const dashboard = readRepositoryFile("components/dashboard/Dashboard.tsx");

  assert.match(onboarding, /<button[\s\S]*type="button"[\s\S]*onClick=\{onClick\}/);
  assert.match(header, /<button[\s\S]*type="button"[\s\S]*onClick=\{handleLogout\}/);
  assert.match(dashboard, /<button[\s\S]*type="button"[\s\S]*router\.refresh\(\)/);
});

test("shared Button defaults to type button so clicks never submit forms by accident", () => {
  const button = readRepositoryFile("components/ui/Button.tsx");
  const settingsFiles = [
    "components/ai/GeneralSettings.tsx",
    "components/ai/VoiceSettings.tsx",
    "components/ai/KnowledgeBase.tsx",
    "components/ai/PhoneSetup.tsx",
    "components/ai/WhatsAppSetup.tsx",
  ];

  assert.match(button, /type = "button"/);
  assert.match(button, /type=\{type\}/);

  for (const file of settingsFiles) {
    assert.match(readRepositoryFile(file), /<Button type="submit"/);
  }
});

test("onboarding capability chips announce their pressed state", () => {
  const chips = readRepositoryFile("components/onboarding/OnboardingUI.tsx");

  assert.match(chips, /aria-pressed=\{selected\}/);
});

test("avatar tone is decorative next to the employee's name", () => {
  const avatar = readRepositoryFile("components/ui/Avatar.tsx");
  const card = readRepositoryFile("components/ai/AIEmployeeCard.tsx");

  assert.match(avatar, /aria-hidden="true"/);
  assert.match(card, /<Avatar name=\{employee\.name\} \/>/);
  assert.match(card, /<h2 className="text-xl font-semibold">\s*\{employee\.name\}/);
});

test("every navigation landmark carries a distinct accessible name", () => {
  const navbar = readRepositoryFile("components/dashboard/Navbar.tsx");
  const sidebar = readRepositoryFile("components/dashboard/Sidebar.tsx");
  const legal = readRepositoryFile("components/LegalPage.tsx");

  assert.match(navbar, /<nav[^>]+aria-label="Workspace shortcuts"/);
  assert.match(sidebar, /<nav[^>]+aria-label="Primary workspace navigation"/);
  assert.match(legal, /<nav[^>]+aria-label="Legal pages"/);
});

test("human-readable dates carry machine-readable time stamps", () => {
  const inbox = readRepositoryFile("app/conversations/page.tsx");
  const team = readRepositoryFile("app/settings/team/page.tsx");

  assert.match(inbox, /<time dateTime=\{item\.last_message_at\}/);
  assert.match(inbox, /<time dateTime=\{message\.created_at\}/);
  assert.match(inbox, /<time dateTime=\{turn\.created_at\}/);
  assert.match(team, /Joined <time dateTime=\{member\.created_at\}>/);
});

test("entrance animations respect the prefers-reduced-motion user setting", () => {
  const dashboard = readRepositoryFile("components/dashboard/Dashboard.tsx");

  assert.match(dashboard, /MotionConfig reducedMotion="user"/);
  assert.ok(
    dashboard.indexOf("<MotionConfig reducedMotion=\"user\">") < dashboard.indexOf("</MotionConfig>"),
  );
});

test("dashboard lists never fake a clickable affordance, and appointment dates are stamped", () => {
  const recentCalls = readRepositoryFile("components/dashboard/RecentCalls.tsx");
  const appointments = readRepositoryFile("components/dashboard/AppointmentsTable.tsx");

  assert.doesNotMatch(recentCalls, /ChevronRight/);
  assert.match(appointments, /<time dateTime=\{item\.scheduled_at\}>/);
});

test("the conversation list is headed by a real heading and exposes its totals", () => {
  const inbox = readRepositoryFile("app/conversations/page.tsx");

  assert.match(inbox, /<h2 className="px-3 py-2 text-xs font-semibold uppercase tracking-\[0\.18em\] text-zinc-500">Recent chats<\/h2>/);
  assert.match(inbox, /\{chatNote\}/);
  assert.match(inbox, /inbox\.conversationsTruncated/);
  assert.match(inbox, /pluralCount\(inbox\.totalConversations, chatScopeLabel\)/);
  assert.match(inbox, /pluralCount\(inbox\.totalMessages, "message"\)/);
  assert.match(inbox, /inbox\.messagesTruncated/);
  assert.match(inbox, /showing the newest \$\{inbox\.messages\.length\}/);
});

test("onboarding screens label every input", () => {
  const screens = readRepositoryFile("components/onboarding/OnboardingScreens.tsx");

  assert.match(
    screens,
    /<textarea[\s\S]*aria-label="Describe your business for the preview"/
  );
});

test("onboarding preview announces its position and refocuses each step", () => {
  const flow = readRepositoryFile("components/onboarding/OnboardingFlow.tsx");
  const ui = readRepositoryFile("components/onboarding/OnboardingUI.tsx");

  assert.match(flow, /<StepDots total=\{4\} current=\{step\} \/>/);
  assert.match(flow, /stepRef\.current\?\.focus\(\{ preventScroll: true \}\)/);
  assert.match(flow, /tabIndex=\{-1\}/);
  assert.match(ui, /className="sr-only"[\s\S]+Step \{current \+ 1\} of \{total\}/);
  assert.match(ui, /aria-hidden="true"/);
});

test("busy labels use a single ellipsis character instead of three dots", () => {
  const files = [
    "components/auth/SignupForm.tsx",
    "components/auth/LoginForm.tsx",
    "components/ai/NewAIEmployeeForm.tsx",
    "components/ai/WhatsAppSetup.tsx",
    "components/ai/VoiceSettings.tsx",
    "components/ai/KnowledgeBase.tsx",
    "components/ai/GeneralSettings.tsx",
    "components/ai/PhoneSetup.tsx",
  ];
  const combined = files.map((file) => readRepositoryFile(file)).join("\n");

  assert.doesNotMatch(combined, /"[A-Za-z\s]+\.\.\."/);
  assert.match(combined, /Creating Account…/);
  assert.match(combined, /Logging In…/);
  assert.match(combined, /Assigning…/);
  assert.match(combined, /Linking…/);
  assert.match(combined, /Deleting…/);
});

test("not-found page matches the app theme, single heading, and offers a way home", () => {
  const notFound = readRepositoryFile("app/not-found.tsx");

  assert.match(notFound, /export const metadata: Metadata = \{[\s\S]*?title: "Page Not Found \| DEXYBOR AI"/);
  assert.match(notFound, /className="flex min-h-screen/);
  assert.doesNotMatch(notFound, /<h2|<h3/);
  assert.match(notFound, /<Link[\s\S]*?href="\/"[\s\S]*?Back to DEXYBOR/);
});

test("workspace sidebar brand stays out of the heading hierarchy", () => {
  const sidebar = readRepositoryFile("components/dashboard/Sidebar.tsx");

  assert.doesNotMatch(sidebar, /<h1/);
  assert.match(sidebar, /DEXYBOR\s*<\/p>/);
  assert.doesNotMatch(sidebar, /<h1[^/]*DEXYBOR/);
});

test("every loading shell declares an accessible busy region", () => {
  const shells: Array<[string, string]> = [
    ["app/settings/issues/loading.tsx", "loading issue reporting"],
    ["app/settings/team/loading.tsx", "loading team settings"],
    ["app/conversations/loading.tsx", "loading conversations"],
    ["app/dashboard/loading.tsx", "loading dashboard"],
    ["app/ai-employees/loading.tsx", "loading AI employees"],
    ["app/ai-employees/[id]/loading.tsx", "loading AI Employee"],
    ["app/ai-employees/[id]/knowledge/loading.tsx", "loading structured knowledge"],
    ["app/ai-employees/[id]/knowledge/sources/loading.tsx", "loading knowledge sources"],
    ["app/ai-employees/[id]/test/loading.tsx", "loading safe AI Employee simulation"],
    ["app/ai-employees/[id]/versions/loading.tsx", "loading AI Employee version history"],
  ];

  for (const [file, label] of shells) {
    const source = readRepositoryFile(file);
    assert.match(source, /aria-busy="true"/);
    assert.match(source, new RegExp(`aria-label="${label}"`, "i"));
  }
});

test("every loading shell keeps the authenticated chrome", () => {
  const shells = [
    "app/settings/issues/loading.tsx",
    "app/settings/team/loading.tsx",
    "app/conversations/loading.tsx",
    "app/dashboard/loading.tsx",
    "app/ai-employees/loading.tsx",
    "app/ai-employees/[id]/loading.tsx",
    "app/ai-employees/[id]/knowledge/loading.tsx",
    "app/ai-employees/[id]/knowledge/sources/loading.tsx",
    "app/ai-employees/[id]/test/loading.tsx",
    "app/ai-employees/[id]/versions/loading.tsx",
  ];

  for (const file of shells) {
    assert.match(readRepositoryFile(file), /import AppLayout/);
    assert.match(readRepositoryFile(file), /<AppLayout>/);
  }
});

test("primary pages expose a page-specific DEXYBOR AI metadata title", () => {
  const pages: Array<[string, string]> = [
    ["app/page.tsx", "AI Employees for Small Business"],
    ["app/welcome/page.tsx", "Welcome"],
    ["app/dashboard/page.tsx", "Dashboard"],
    ["app/ai-employees/page.tsx", "AI Employees"],
    ["app/ai-employees/[id]/page.tsx", "AI Employee"],
    ["app/ai-employees/[id]/knowledge/page.tsx", "Knowledge"],
    ["app/ai-employees/[id]/knowledge/sources/page.tsx", "Knowledge Sources"],
    ["app/ai-employees/[id]/test/page.tsx", "Test AI Employee"],
    ["app/ai-employees/[id]/versions/page.tsx", "Version History"],
    ["app/dashboard/ai-employees/new/page.tsx", "New AI Employee"],
    ["app/conversations/page.tsx", "Conversations"],
    ["app/settings/issues/page.tsx", "Issue Reporting"],
    ["app/settings/team/page.tsx", "Team Settings"],
    ["app/settings/audit/page.tsx", "Audit log"],
    ["app/login/page.tsx", "Login"],
    ["app/signup/page.tsx", "Sign Up"],
    ["app/forgot-password/page.tsx", "Forgot Password"],
    ["app/reset-password/page.tsx", "Reset Password"],
  ];

  for (const [file, title] of pages) {
    assert.match(readRepositoryFile(file), new RegExp(`export const metadata: Metadata = \\{[\\s\\S]*?title: "${title} \\| DEXYBOR AI"[\\s\\S]*?\\};`));
  }
});

test("public landing page explains the app and its Google Calendar scope without a login wall", () => {
  const landing = readRepositoryFile("app/page.tsx");
  const welcome = readRepositoryFile("app/welcome/page.tsx");
  const proxy = readRepositoryFile("proxy.ts");
  const privacy = readRepositoryFile("app/privacy-policy/page.tsx");

  assert.doesNotMatch(landing, /OnboardingFlow/);
  assert.match(welcome, /OnboardingFlow/);
  assert.match(landing, /href="\/privacy-policy"/);
  assert.match(landing, /href="\/terms"/);
  assert.match(landing, /href="\/data-deletion"/);
  assert.match(landing, /auth\/calendar\.events\.owned/);
  assert.doesNotMatch(proxy, /matcher: \[[^\]]*"\/",?/);
  assert.match(privacy, /Google Calendar data/);
  assert.match(privacy, /calendar\.events\.owned/);
});

test("root layout declares a dark theme-color for the browser chrome", () => {
  const layout = readRepositoryFile("app/layout.tsx");
  const metadataBlock = layout.match(/export const metadata: Metadata = \{[\s\S]*?\};/)?.[0];

  assert.ok(metadataBlock, "root layout exports a metadata object");
  assert.doesNotMatch(metadataBlock, /themeColor/i);
  assert.match(layout, /export const viewport: Viewport = \{/);
  assert.match(layout, /themeColor: "#09090b"/);
});

test("partitive count labels keep the plural because the noun agrees with the total", () => {
  const card = readRepositoryFile("components/ai/AIEmployeeCard.tsx");
  const detailPage = readRepositoryFile("app/ai-employees/[id]/page.tsx");
  const knowledge = readRepositoryFile("components/ai/StructuredKnowledgeManager.tsx");
  const sources = readRepositoryFile("components/ai/KnowledgeSourceRegistry.tsx");
  const sandbox = readRepositoryFile("components/ai/EmployeeTestSandbox.tsx");

  assert.match(card, /\{readinessCount\}\/\{readinessTotal\} requirements/);
  assert.match(detailPage, /requirements/);
  assert.match(knowledge, /of 50 retained entries shown/);
  assert.match(sources, /of 50 references shown/);
  assert.match(sandbox, /prior turns entered/);
});

test("global search is reachable, wired, and never disabled", () => {
  const navbar = readRepositoryFile("components/dashboard/Navbar.tsx");
  const header = readRepositoryFile("components/dashboard/DashboardHeader.tsx");
  const page = readRepositoryFile("app/search/page.tsx");
  const loader = readRepositoryFile("app/search/loading.tsx");

  assert.match(navbar, /href="\/search"/);

  assert.match(header, /action="\/search"/);
  assert.match(header, /method="get"/);
  assert.match(header, /name="q"/);
assert.doesNotMatch(header, /Global search \(coming later\)/);
  assert.doesNotMatch(header, /Search — coming later/);

  assert.match(page, /export const metadata: Metadata = \{ title: "Search \| DEXYBOR AI" \}/);
  assert.match(page, /searchParams: Promise<\{ q\?: string \| string\[\] \}>/);
  assert.match(page, /await searchParams/);
  assert.match(page, /requireAuthenticatedUser\(\)/);
  assert.match(page, /<AppLayout>/);
  assert.match(page, /role="search"/);
  assert.match(page, /action="\/search"/);
  assert.match(page, /method="get"/);

  assert.match(loader, /aria-label="Loading search"/);
});

test("search query text is sanitized for LIKE and or() filters", () => {
  assert.equal(sanitizeLikeTerm("   Priya   "), "Priya");
  assert.equal(sanitizeLikeTerm("100% real customer"), "100 real customer");
  assert.equal(sanitizeLikeTerm("a_b_c"), "abc");
  assert.equal(sanitizeLikeTerm("quoted \"stuff\" here"), "quoted stuff here");
  assert.equal(sanitizeLikeTerm("    "), "");
  assert.equal(sanitizeLikeTerm("backslash\\value"), "backslashvalue");
});

test("notifications are real: page, shell, badge, and sidebar entry", () => {
  const pageSource = readRepositoryFile("app/notifications/page.tsx");
  const loader = readRepositoryFile("app/notifications/loading.tsx");
  const header = readRepositoryFile("components/dashboard/DashboardHeader.tsx");
  const sidebar = readRepositoryFile("components/dashboard/Sidebar.tsx");
  const dashboardPage = readRepositoryFile("app/dashboard/page.tsx");

  assert.match(pageSource, /export const metadata: Metadata = \{ title: "Notifications \| DEXYBOR AI" \}/);
  assert.match(pageSource, /requireAuthenticatedUser\(\)/);
  assert.match(pageSource, /<AppLayout>/);
  assert.match(pageSource, /<h1 className="text-4xl font-bold">Notifications<\/h1>/);
  assert.match(loader, /aria-label="Loading notifications"/);

  assert.match(dashboardPage, /getNotifications\(supabase\)/);
  assert.match(header, /href="\/notifications"/);
assert.match(header, /notificationCount > 0/);
  assert.doesNotMatch(header, /Notifications \(coming later\)/);
  assert.doesNotMatch(header, /notifications are not connected/i);
  assert.match(sidebar, /name: "Notifications",\s*\n\s*icon: Bell,\s*\n\s*href: "\/notifications",/);
});

test("dashboard surfaces notification items in an attention panel with links", () => {
  const dashboardPage = readRepositoryFile("app/dashboard/page.tsx");
  const dashboard = readRepositoryFile("components/dashboard/Dashboard.tsx");

  assert.match(dashboardPage, /notificationItems=\{notificationResult\.error \? null : notificationResult\.data\}/);
  assert.match(dashboard, /href=\{item\.href\}/);
  assert.match(dashboard, /AttentionPanel items=\{notificationItems\}/);
  assert.match(dashboard, /Attention needed/);
  assert.match(dashboard, /View all notifications/);
  assert.match(dashboard, /TONE_CLASS\[item\.tone\]/);
  assert.match(dashboard, /href="\/notifications"/);
});

test("dashboard sign-out never double-submits and reports honest failures", () => {
  const header = readRepositoryFile("components/dashboard/DashboardHeader.tsx");

  assert.match(header, /useState/);
  assert.match(header, /if \(signingOut\) return/);
  assert.match(header, /signingOut/);
  assert.match(header, /setSigningOut\(true\)/);
  assert.match(header, /try \{[\s\S]*?await supabase\.auth\.signOut\(\)/);
  assert.match(header, /catch \{[\s\S]*?setFeedback\(/);
  assert.match(header, /setFeedback\(\{ type: "error", text: "Sign-out failed\. Please try again\." \}\)/);
  assert.match(header, /setSigningOut\(false\)/);
  assert.match(header, /disabled=\{signingOut\}/);
  assert.match(header, /aria-busy=\{signingOut\}/);
  assert.match(header, /Signing out…/);
  assert.match(header, /SettingsFeedback/);
  assert.match(header, /dashboard-sign-out-feedback/);
  assert.match(header, /router\.refresh\(\);\s*router\.push\("\/login"\)/);
});

test("dashboard retry announces the failure and the pending retry state", () => {
  const dashboard = readRepositoryFile("components/dashboard/Dashboard.tsx");

  assert.match(dashboard, /role="alert"/);
  assert.match(dashboard, /aria-live="assertive"/);
  assert.match(dashboard, /useTransition/);
  assert.match(dashboard, /startTransition/);
  assert.match(dashboard, /disabled=\{isPending\}/);
  assert.match(dashboard, /aria-busy=\{isPending\}/);
  assert.match(dashboard, /isPending \? "Retrying/);
  assert.match(dashboard, /router\.refresh\(\)/);
});

test("dashboard activity and record lists expose named list semantics and live empty states", () => {
  const calls = readRepositoryFile("components/dashboard/RecentCalls.tsx");
  const appointments = readRepositoryFile("components/dashboard/AppointmentsTable.tsx");
  const activity = readRepositoryFile("components/dashboard/RecentActivity.tsx");

  assert.match(calls, /<section aria-labelledby="recent-calls-heading">/);
  assert.match(appointments, /<section aria-labelledby="appointments-heading">/);
  assert.match(activity, /<section aria-labelledby="recent-activity-heading">/);

  assert.match(calls, /<ul aria-labelledby="recent-calls-heading"/);
  assert.match(appointments, /<ul aria-labelledby="appointments-heading"/);
  assert.match(activity, /<ul aria-labelledby="recent-activity-heading"/);

  for (const source of [calls, appointments, activity]) {
    assert.match(source, /role="status"/);
  }

  assert.match(calls, /<Calendar[\s\S]*?aria-hidden|<Clock[\s\S]*?aria-hidden|<Phone[\s\S]*?aria-hidden/);
  assert.match(appointments, /<Calendar size=\{16\} aria-hidden="true" \/>/);
  assert.match(appointments, /<Clock size=\{16\} aria-hidden="true" \/>/);
  assert.match(appointments, /<MapPin size=\{16\} aria-hidden="true" \/>/);
});

test("dashboard sign-out null-supabase fallback reports the failure honestly", () => {
  const header = readRepositoryFile("components/dashboard/DashboardHeader.tsx");

  assert.match(header, /if \(!supabase\)/);
  assert.match(header, /setFeedback\(\{ type: "error", text: "Sign-out unavailable/);
  assert.match(header, /setSigningOut\(false\)/);
  assert.doesNotMatch(header, /if \(!supabase\)[\s\S]{0,100}router\.push/);
});

test("AI employee card no longer uses client-only directives", () => {
  const card = readRepositoryFile("components/ai/AIEmployeeCard.tsx");

  assert.doesNotMatch(card, /^"use client";/m, "AIEmployeeCard must not declare \"use client\" after removing router hooks");
  assert.doesNotMatch(card, /useRouter|useState|useEffect|useRef/, "AIEmployeeCard must not import client-only React hooks");
  assert.match(card, /import Link from "next\/link"/);
  assert.match(card, /focus-visible:ring-2 focus-visible:ring-cyan-400/);
});

test("AI employee cards navigate with a real link and expose a labeled progress bar", () => {
  const card = readRepositoryFile("components/ai/AIEmployeeCard.tsx");

  assert.doesNotMatch(card, /useRouter|router\.push/);
  assert.match(card, /import Link from "next\/link"/);
  assert.match(card, /href=\{`\/ai-employees\/\$\{employee\.id\}`\}/);
  assert.match(card, /focus-visible:ring-2 focus-visible:ring-cyan-400/);
  assert.match(card, /role="progressbar"/);
  assert.match(card, /aria-valuenow=\{readyPct\}/);
  assert.match(card, /aria-valuemin=\{0\}/);
  assert.match(card, /aria-valuemax=\{100\}/);
  assert.match(card, /aria-label=\{`Activation readiness \$\{readyPct\}%`\}/);
});

test("dashboard header icons remain decorative for screen readers", () => {
  const header = readRepositoryFile("components/dashboard/DashboardHeader.tsx");

  assert.match(header, /<Search size=\{18\} className="shrink-0 text-zinc-500" aria-hidden="true" \/>/);
  assert.match(header, /<Bell size=\{18\} aria-hidden="true" \/>/);
  assert.match(header, /<Settings size=\{18\} aria-hidden="true" \/>/);
  assert.match(header, /<Plus size=\{18\} aria-hidden="true" \/>/);
  assert.match(header, /<LogOut size=\{18\} aria-hidden="true" \/>/);
});

test("B9 agent console views are gated before reads and render no customer content", () => {
  const detail = readRepositoryFile("app/settings/agent-runtime/[id]/page.tsx");
  const approvals = readRepositoryFile("app/settings/agent-runtime/approvals/page.tsx");
  const projection = readRepositoryFile("lib/agent/b9Console.ts");
  const consolePage = readRepositoryFile("app/settings/agent-runtime/page.tsx");

  // Both new views check the kill switch before touching workspace data.
  assert.match(
    detail,
    /inspectAgentRuntimeGate\(process\.env\)[\s\S]*?if \(!gate\.enabled\)[\s\S]*?getVisibleAgentTask/,
    "task detail must be gated before it reads a task",
  );
  assert.match(
    approvals,
    /inspectAgentRuntimeGate\(process\.env\)[\s\S]*?if \(!gate\.enabled\)[\s\S]*?listVisibleAgentTasks/,
    "approval queue must be gated before it lists tasks",
  );

  // No raw task text, event payload, evidence or failure reason in rendered JSX.
  for (const [label, source] of [
    ["task detail", detail],
    ["approval queue", approvals],
  ] as const) {
    assert.doesNotMatch(source, /\{task\.goal\}/, `${label} must not render task text`);
    assert.doesNotMatch(source, /\{[^}]*\.payload/, `${label} must not render a payload`);
    assert.doesNotMatch(source, /\{[^}]*\.evidence/, `${label} must not render evidence`);
    assert.doesNotMatch(source, /\{[^}]*failureReason/, `${label} must not render a raw failure reason`);
  }

  // The only value path is the content-free projection.
  assert.match(detail, /projectB9TaskDetail\(/);
  assert.match(approvals, /projectB9ApprovalQueue\(/);
  assert.match(projection, /export function toSafeB9Code/);
  assert.doesNotMatch(projection, /\bgoal:/);
  assert.doesNotMatch(projection, /\bpayload:/);

  // The existing read-only console links to both new views.
  assert.match(consolePage, /href="\/settings\/agent-runtime\/approvals"/);
  assert.match(consolePage, /href=\{`\/settings\/agent-runtime\/\$\{task\.id\}`\}/);
});
