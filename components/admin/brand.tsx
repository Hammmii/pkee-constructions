export function StaffLogo() {
  return (
    <span style={{ display: "inline-flex", alignItems: "baseline", gap: ".4em", fontWeight: 700 }}>
      <span style={{ letterSpacing: ".12em" }}>PKEE</span>
      <span style={{ fontSize: ".78em", fontWeight: 500 }}>Constructions</span>
    </span>
  );
}

export function StaffIcon() {
  return (
    <span role="img" aria-label="PKEE" style={{ fontWeight: 750 }}>
      P<span aria-hidden>.</span>
    </span>
  );
}
