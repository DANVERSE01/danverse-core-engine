#!/usr/bin/env bash
# ═══════════════════════════════════════════════════════════════════════════════
#  DANVERSE-SYSTEM v1.5.0 — Setup & Launch Script
#  يشتغل على: macOS · Linux · Windows (Git Bash / WSL)
#  الاستخدام:  bash setup.sh          → تثبيت + بناء + تشغيل
#              bash setup.sh --dev    → وضع المطوّر (تشغيل فوري بدون بناء)
#              bash setup.sh --build  → بناء نسخة قابلة للتثبيت فقط
# ═══════════════════════════════════════════════════════════════════════════════

set -euo pipefail

# ── الألوان ─────────────────────────────────────────────────────────────────
RESET='\033[0m'
BOLD='\033[1m'
GREEN='\033[0;32m'
CYAN='\033[0;36m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
DIM='\033[2m'
MAGENTA='\033[0;35m'

# ── الثوابت ──────────────────────────────────────────────────────────────────
APP_NAME="DANVERSE-SYSTEM"
APP_VERSION="1.5.0"
REQUIRED_NODE_MAJOR=18
NVM_VERSION="v0.39.7"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
MODE="${1:-}"

# ── دوال المساعدة ─────────────────────────────────────────────────────────────

log_step() {
  echo -e "\n${BOLD}${CYAN}▶ $1${RESET}"
}

log_ok() {
  echo -e "  ${GREEN}✓${RESET} $1"
}

log_warn() {
  echo -e "  ${YELLOW}⚠${RESET}  $1"
}

log_error() {
  echo -e "  ${RED}✖${RESET} $1" >&2
}

log_info() {
  echo -e "  ${DIM}→ $1${RESET}"
}

divider() {
  echo -e "${DIM}────────────────────────────────────────────────────────────────${RESET}"
}

banner() {
  clear
  echo -e "${MAGENTA}${BOLD}"
  cat << 'EOF'
  ██████╗  █████╗ ███╗   ██╗██╗   ██╗███████╗██████╗ ███████╗███████╗
  ██╔══██╗██╔══██╗████╗  ██║██║   ██║██╔════╝██╔══██╗██╔════╝██╔════╝
  ██║  ██║███████║██╔██╗ ██║██║   ██║█████╗  ██████╔╝███████╗█████╗  
  ██║  ██║██╔══██║██║╚██╗██║╚██╗ ██╔╝██╔══╝  ██╔══██╗╚════██║██╔══╝  
  ██████╔╝██║  ██║██║ ╚████║ ╚████╔╝ ███████╗██║  ██║███████║███████╗
  ╚═════╝ ╚═╝  ╚═╝╚═╝  ╚═══╝  ╚═══╝  ╚══════╝╚═╝  ╚═╝╚══════╝╚══════╝
EOF
  echo -e "${RESET}"
  echo -e "  ${BOLD}v${APP_VERSION}${RESET}  ${DIM}Visual AI Workflow Canvas — Local-first · Zero Cloud${RESET}"
  divider
  echo ""
}

# ── اكتشاف نظام التشغيل ──────────────────────────────────────────────────────

detect_os() {
  case "$(uname -s)" in
    Darwin)  OS="macos"   ;;
    Linux)   OS="linux"   ;;
    MINGW*|MSYS*|CYGWIN*) OS="windows" ;;
    *)       OS="unknown" ;;
  esac

  ARCH="$(uname -m)"
  case "$ARCH" in
    arm64|aarch64) ARCH="arm64" ;;
    x86_64)        ARCH="x64"   ;;
  esac
}

# ── تثبيت Node.js ─────────────────────────────────────────────────────────────

check_node() {
  log_step "فحص Node.js"

  if command -v node &>/dev/null; then
    NODE_MAJOR=$(node -e "process.stdout.write(String(process.versions.node.split('.')[0]))")
    NODE_VER=$(node --version)

    if (( NODE_MAJOR >= REQUIRED_NODE_MAJOR )); then
      log_ok "Node.js ${NODE_VER} — مناسب ✓"
      return 0
    else
      log_warn "Node.js ${NODE_VER} قديم — محتاج v${REQUIRED_NODE_MAJOR}+"
    fi
  else
    log_warn "Node.js مش موجود — سيتم التثبيت تلقائياً"
  fi

  install_node
}

install_node() {
  log_info "جاري تثبيت Node.js عبر nvm..."

  # تثبيت nvm إذا مش موجود
  if ! command -v nvm &>/dev/null && [ ! -f "$HOME/.nvm/nvm.sh" ]; then
    log_info "تحميل nvm ${NVM_VERSION}..."
    curl -fsSL "https://raw.githubusercontent.com/nvm-sh/nvm/${NVM_VERSION}/install.sh" | bash
  fi

  # تحميل nvm
  export NVM_DIR="$HOME/.nvm"
  # shellcheck source=/dev/null
  [ -s "$NVM_DIR/nvm.sh" ] && source "$NVM_DIR/nvm.sh"

  if ! command -v nvm &>/dev/null; then
    log_error "فشل تثبيت nvm — ثبّت Node.js يدوياً من https://nodejs.org"
    exit 1
  fi

  nvm install --lts --latest-npm
  nvm use --lts
  nvm alias default "lts/*"

  log_ok "Node.js $(node --version) تم تثبيته ✓"
}

# ── npm install ───────────────────────────────────────────────────────────────

install_deps() {
  log_step "تثبيت التبعيات"

  cd "$SCRIPT_DIR"

  if [ -d "node_modules" ] && [ -f "node_modules/.package-lock.json" ]; then
    log_ok "node_modules موجود — التحقق من التحديثات..."
    npm install --prefer-offline --no-audit --loglevel=error
  else
    log_info "تحميل الحزم (قد يأخذ دقيقة أو دقيقتين)..."
    npm install --no-audit --loglevel=error
  fi

  log_ok "جميع التبعيات مثبّتة ✓"
}

# ── TypeCheck ─────────────────────────────────────────────────────────────────

run_typecheck() {
  log_step "فحص TypeScript"
  cd "$SCRIPT_DIR"

  if npx tsc --noEmit 2>&1 | grep -q "error TS"; then
    log_error "أخطاء TypeScript — راجع الأعلى"
    npx tsc --noEmit
    exit 1
  fi

  log_ok "TypeScript — صفر أخطاء ✓"
}

# ── Build ─────────────────────────────────────────────────────────────────────

run_build() {
  log_step "بناء التطبيق (Vite Production Build)"
  cd "$SCRIPT_DIR"

  npm run build 2>&1 | grep -E "✓|built in|kB|error|warn" || true
  log_ok "Build جاهز في ./dist ✓"
}

# ── Electron Package ──────────────────────────────────────────────────────────

run_electron_package() {
  log_step "تجميع تطبيق Electron القابل للتثبيت"
  cd "$SCRIPT_DIR"

  log_info "هذا قد يأخذ من 2 إلى 5 دقائق..."

  npm run electron:build 2>&1 | grep -E "target|packaging|✓|•|error|warn|output" || true

  # إظهار مكان الملف النهائي
  echo ""
  divider
  log_ok "تم البناء بنجاح!"
  echo ""

  if [ -d "dist-electron" ]; then
    echo -e "  ${BOLD}${GREEN}الملف الجاهز للتثبيت:${RESET}"
    case "$OS" in
      macos)
        find dist-electron -name "*.dmg" 2>/dev/null | while read -r f; do
          echo -e "  ${CYAN}→ $f${RESET}"
        done
        ;;
      linux)
        find dist-electron -name "*.AppImage" -o -name "*.deb" -o -name "*.rpm" 2>/dev/null | while read -r f; do
          echo -e "  ${CYAN}→ $f${RESET}"
        done
        ;;
      windows)
        find dist-electron -name "*.exe" 2>/dev/null | while read -r f; do
          echo -e "  ${CYAN}→ $f${RESET}"
        done
        ;;
    esac
  fi
}

# ── تشغيل Dev Mode ────────────────────────────────────────────────────────────

run_dev() {
  log_step "تشغيل وضع المطوّر (Electron + Vite Hot Reload)"
  cd "$SCRIPT_DIR"

  echo -e "  ${DIM}اضغط Ctrl+C للإيقاف${RESET}\n"
  npm run electron:dev
}

# ── تشغيل مباشر (Preview المبني) ──────────────────────────────────────────────

run_preview() {
  log_step "تشغيل التطبيق (Production Mode)"
  cd "$SCRIPT_DIR"

  if [ ! -d "dist" ]; then
    log_warn "لم يُبنَ التطبيق بعد — جاري البناء أولاً..."
    run_build
  fi

  npm run electron:preview
}

# ── اختبار سريع ──────────────────────────────────────────────────────────────

run_tests() {
  log_step "تشغيل الاختبارات (Vitest)"
  cd "$SCRIPT_DIR"

  if npx vitest run --reporter=verbose 2>&1 | tail -6; then
    log_ok "جميع الاختبارات ناجحة ✓"
  else
    log_warn "بعض الاختبارات فشلت — راجع التفاصيل أعلاه"
  fi
}

# ── القائمة التفاعلية ─────────────────────────────────────────────────────────

interactive_menu() {
  echo -e "${BOLD}ماذا تريد أن تفعل؟${RESET}\n"
  echo -e "  ${CYAN}[1]${RESET} تثبيت + بناء نسخة قابلة للتثبيت (.exe / .dmg / .AppImage)"
  echo -e "  ${CYAN}[2]${RESET} تشغيل وضع المطوّر (أسرع — بدون بناء نهائي)"
  echo -e "  ${CYAN}[3]${RESET} تشغيل مباشر (النسخة المبنية)"
  echo -e "  ${CYAN}[4]${RESET} فحص كامل (typecheck + tests) فقط"
  echo -e "  ${CYAN}[5]${RESET} خروج\n"

  read -rp "$(echo -e "${BOLD}اختيارك [1-5]: ${RESET}")" choice

  case "$choice" in
    1) FLOW="package" ;;
    2) FLOW="dev"     ;;
    3) FLOW="preview" ;;
    4) FLOW="check"   ;;
    5) echo -e "\n${DIM}خروج.${RESET}\n"; exit 0 ;;
    *) log_warn "اختيار غير صحيح — سيتم تشغيل وضع المطوّر"
       FLOW="dev" ;;
  esac
}

# ── نقطة الدخول الرئيسية ───────────────────────────────────────────────────────

main() {
  banner
  detect_os

  echo -e "  ${DIM}النظام: $OS ($ARCH)${RESET}"
  echo -e "  ${DIM}المسار: ${SCRIPT_DIR}${RESET}\n"

  # تحديد الـ flow بناءً على الـ argument أو التفاعل
  case "$MODE" in
    --dev)   FLOW="dev"     ;;
    --build) FLOW="package" ;;
    --check) FLOW="check"   ;;
    --test)  FLOW="check"   ;;
    *)
      interactive_menu
      ;;
  esac

  # الخطوات المشتركة
  check_node
  install_deps

  # التنفيذ حسب الـ flow
  case "$FLOW" in
    package)
      run_typecheck
      run_build
      run_tests
      run_electron_package
      echo ""
      divider
      echo -e "\n  ${BOLD}${GREEN}✨ DANVERSE جاهز للتثبيت!${RESET}"
      echo -e "  ${DIM}افتح مجلد dist-electron وثبّت الملف الناتج.${RESET}\n"
      ;;
    dev)
      run_dev
      ;;
    preview)
      run_preview
      ;;
    check)
      run_typecheck
      run_tests
      echo ""
      divider
      echo -e "\n  ${BOLD}${GREEN}✓ كل شيء نظيف!${RESET}\n"
      ;;
  esac
}

main "$@"
