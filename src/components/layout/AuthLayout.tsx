import { Target } from "lucide-react";
import LanguageSwitch from "../theme/LanguageSwitch";
import ThemeToggle from "../theme/ThemeToggle";

interface AuthLayoutProps {
    title: string;
    subtitle?: string;
    children: React.ReactNode;
    footer?: React.ReactNode;
}

// Shared frame of the login and register pages (they sit outside the app layout,
// so they carry their own language and theme switches)
const AuthLayout = ({ title, subtitle, children, footer }: AuthLayoutProps) => (
    <div className="flex flex-col min-h-screen bg-[var(--bg-app)]">
        <div className="flex items-center justify-between gap-3 px-4 py-3">
            <span className="flex items-center gap-2.5 text-[17px] font-bold text-[var(--text-color)]">
                <span className="grid w-[30px] h-[30px] rounded-lg place-items-center text-white bg-[var(--accent)]">
                    <Target size={18} />
                </span>
                Project Goal
            </span>
            <div className="flex items-center gap-2">
                <LanguageSwitch />
                <ThemeToggle />
            </div>
        </div>

        <main className="flex items-center justify-center flex-1 px-4 py-8">
            <div className="w-full max-w-[420px] p-6 sm:p-8 panel shadow-[var(--shadow-card)]">
                <h1 className="m-0 text-2xl font-semibold text-[var(--text-color)]">{title}</h1>
                {subtitle && <p className="mt-1 mb-0 text-[var(--text-muted)]">{subtitle}</p>}
                <div className="mt-6">{children}</div>
                {footer && (
                    <div className="pt-4 mt-6 text-sm text-center border-t border-[var(--border-default)] text-[var(--text-secondary)]">
                        {footer}
                    </div>
                )}
            </div>
        </main>
    </div>
);

export default AuthLayout;
