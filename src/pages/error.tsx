import { Button, Result } from "antd";
import { isRouteErrorResponse, useNavigate, useRouteError } from "react-router-dom";
import { RouteError } from "../types/RouteError";
import { useI18n } from "../i18n/LanguageContext";

// Shown by the router when a page crashes or a route fails to load
export default function ErrorPage() {
    const { t } = useI18n();
    const navigate = useNavigate();
    const error = useRouteError();
    console.error(error);

    const notFound = isRouteErrorResponse(error) && error.status === 404;
    let detail = '';
    if (typeof error === 'object' && error !== null) {
        const err = error as RouteError;
        detail = err.statusText || err.message || '';
    }

    return (
        <div className="grid min-h-screen px-4 place-items-center bg-[var(--bg-app)]">
            <Result
                status={notFound ? "404" : "error"}
                title={<span className="text-[var(--text-color)]">{notFound ? t('error.notFoundTitle') : t('error.title')}</span>}
                subTitle={
                    <span className="text-[var(--text-muted)]">
                        {notFound ? t('error.notFoundHint') : t('error.hint')}
                        {detail && !notFound && <><br /><code className="text-xs">{detail}</code></>}
                    </span>
                }
                extra={[
                    <Button key="home" type="primary" onClick={() => navigate('/goal')}>{t('error.backHome')}</Button>,
                    <Button key="reload" onClick={() => window.location.reload()}>{t('error.reload')}</Button>,
                ]}
            />
        </div>
    );
}
