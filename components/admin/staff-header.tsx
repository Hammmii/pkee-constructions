import { ADMIN_CSS } from "./styles";

export function StaffHeader({
  title,
  description,
  current,
  sales = true,
}: {
  title: string;
  description: string;
  current: "overview" | "pipeline" | "activity";
  sales?: boolean;
}) {
  const links = [
    { id: "overview", href: "/admin", label: "Overview" },
    { id: "pipeline", href: "/admin/pipeline", label: "Quote pipeline" },
    { id: "activity", href: "/admin/activity", label: "Recent requests" },
  ] as const;

  return (
    <>
      <style>{ADMIN_CSS}</style>
      <header className="pk-header">
        <div>
          <p className="pk-brand">PKEE Constructions</p>
          <h1 className="pk-h1">{title}</h1>
          <p className="pk-sub">{description}</p>
        </div>
        {sales && (
          <nav className="pk-nav" aria-label="Staff workspace">
            {links.map(({ id, href, label }) => (
              <a href={href} key={id} aria-current={current === id ? "page" : undefined}>
                {label}
              </a>
            ))}
          </nav>
        )}
      </header>
    </>
  );
}
