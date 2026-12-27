/** Styles scoped to the PKEE views, using the active Payload theme. */
export const ADMIN_CSS = `
.pk-wrap {
  --pk-ink: #171510; --pk-paper: #f7f3ea; --pk-card: #fffdf7; --pk-muted: #59534a;
  --pk-line: #d6ccba; --pk-accent: #936a39; --pk-error: #912521;
  box-sizing: border-box; width: 100%; max-width: 76rem; min-width: 0; margin: 0 auto;
  padding: clamp(1rem, 3.5vw, 3rem); color: var(--pk-ink); background: var(--pk-paper);
}
[data-theme="dark"] .pk-wrap {
  --pk-ink: #f3eee4; --pk-paper: #211d18; --pk-card: #2b261e; --pk-muted: #c2b6a5;
  --pk-line: #564d40; --pk-accent: #d5b078; --pk-error: #ffb4ad;
}
.pk-wrap-wide { max-width: 96rem; }
.pk-wrap *, .pk-wrap *::before, .pk-wrap *::after { box-sizing: border-box; }
.pk-wrap h1, .pk-wrap h2, .pk-wrap p, .pk-wrap ul, .pk-wrap dl, .pk-wrap dd { margin: 0; }
.pk-wrap a { color: inherit; text-underline-offset: .25em; }
.pk-wrap :is(a, button, select, input):focus-visible { outline: 2px solid var(--pk-accent); outline-offset: 3px; }
.pk-wrap :is(button, input, select) { font: inherit; }
.pk-wrap input[type="checkbox"] { accent-color: var(--pk-ink); }
.pk-wrap button { cursor: pointer; }
.pk-wrap :is(input[type="search"], select) {
  min-height: 2.75rem; width: 100%; max-width: 100%; border: 1px solid var(--pk-line);
  border-radius: .65rem; padding: .5rem .65rem; color: var(--pk-ink); background: var(--pk-card);
}
.pk-header { display: grid; gap: 1.4rem; padding-bottom: 1.2rem; border-bottom: 1px solid var(--pk-line); }
.pk-wrap .pk-brand { margin-bottom: .6rem; font-size: .78rem; font-weight: 700; letter-spacing: .12em; }
.pk-wrap .pk-h1 { font-size: clamp(2rem, 4.5vw, 3.45rem); line-height: 1.05; letter-spacing: -.045em; font-weight: 650; }
.pk-wrap .pk-sub { margin-top: .6rem; color: var(--pk-muted); }
.pk-nav { display: flex; flex-wrap: wrap; gap: .35rem 1.25rem; }
.pk-nav a { display: inline-flex; align-items: center; min-height: 2.75rem; text-decoration: none; font-weight: 600; }
.pk-nav a[aria-current="page"], .pk-nav a:hover { text-decoration: underline; text-decoration-color: var(--pk-accent); text-decoration-thickness: 2px; }
.pk-totals { display: flex; flex-wrap: wrap; gap: 1rem clamp(1.5rem, 6vw, 4rem); padding: 1.6rem 0 .4rem; }
.pk-totals dt { color: var(--pk-muted); font-size: .9rem; }
.pk-totals dd { font-size: 2.1rem; line-height: 1.4; font-weight: 650; font-variant-numeric: tabular-nums; }
.pk-section { margin-top: clamp(1.6rem, 3vw, 2.7rem); }
.pk-wrap .pk-section h2 { font-size: 1.42rem; line-height: 1.25; letter-spacing: -.025em; }
.pk-section-head { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 1rem; margin-bottom: .8rem; }
.pk-section-head p { margin-top: .25rem; }
.pk-wrap .pk-button, .pk-pipeline-views button, .pk-quote-save button, .pk-filters button {
  display: inline-flex; align-items: center; justify-content: center; min-height: 2.75rem;
  border: 1px solid var(--pk-line); border-radius: 999px; padding: .45rem .95rem;
  color: var(--pk-ink); background: var(--pk-card); text-decoration: none; font-weight: 600;
}
.pk-wrap .pk-button, .pk-pipeline-views button[aria-pressed="true"] { background: var(--pk-ink); color: var(--pk-paper); }
.pk-wrap .pk-button:hover { text-decoration: underline; }
.pk-follow-list, .pk-queue-list, .pk-shortcuts, .pk-activity, .pk-pipeline-list { padding: 0; list-style: none; }
.pk-follow-row, .pk-queue-list li { display: grid; align-items: center; gap: .4rem 1rem; padding: .65rem 0; border-bottom: 1px solid var(--pk-line); }
.pk-follow-row { grid-template-columns: minmax(0,1fr) minmax(7rem,auto) minmax(10rem,auto) auto; }
.pk-follow-row:first-child, .pk-queue-list li:first-child { border-top: 1px solid var(--pk-line); }
.pk-wrap .pk-queue-list { margin-top: .8rem; }
.pk-queue-list li { grid-template-columns: minmax(8rem,1fr) minmax(12rem,2fr) auto; }
.pk-queue-age { display: grid; min-width: 0; gap: .45rem; }
.pk-queue-age p { display: flex; flex-wrap: wrap; gap: .2rem .85rem; }
.pk-age-older { color: var(--pk-ink); font-weight: 650; }
.pk-count-bar { display: flex; width: 100%; height: .5rem; border-radius: 999px; overflow: hidden; background: var(--pk-line); }
.pk-count-bar span { display: block; height: 100%; background: var(--pk-accent); }
.pk-count-bar .pk-count-bar-older { background: var(--pk-ink); }
.pk-wrap .pk-stage-list { list-style: none; padding: .35rem 0 0; }
.pk-stage-list li { display: grid; grid-template-columns: minmax(7rem,1fr) minmax(2rem,3fr) minmax(2ch,auto); align-items: center; gap: .75rem; padding: .55rem 0; border-bottom: 1px solid var(--pk-line); }
.pk-stage-list li > strong { text-align: right; font-variant-numeric: tabular-nums; }
.pk-shortcuts { display: flex; flex-wrap: wrap; gap: .5rem 1.5rem; }
.pk-record, .pk-export, .pk-shortcuts a { display: inline-flex; align-items: center; min-height: 2.75rem; font-weight: 600; overflow-wrap: anywhere; }
.pk-export { font-size: .85rem; }
.pk-muted, .pk-subline { color: var(--pk-muted); font-size: .875rem; }
.pk-subline { display: block; overflow-wrap: anywhere; }
.pk-empty, .pk-pipeline-empty { padding: .9rem 0; color: var(--pk-muted); }
.pk-chip, .pk-type { display: inline-block; border: 1px solid var(--pk-line); border-radius: 999px; padding: .18rem .6rem; font-size: .78rem; }
.pk-pipeline-toolbar, .pk-filters { display: flex; flex-wrap: wrap; align-items: flex-end; gap: .8rem 1rem; margin: 1.25rem 0; }
.pk-pipeline-search, .pk-filters label, .pk-quote-controls label { display: grid; gap: .35rem; min-width: 0; font-size: .88rem; }
.pk-pipeline-search { flex: 1; min-width: min(100%,15rem); max-width: 26rem; }
.pk-pipeline-scope { display: inline-flex; align-items: center; gap: .4rem; min-height: 2.75rem; }
.pk-pipeline-views { display: flex; flex-wrap: wrap; gap: .35rem; }
.pk-wrap .pk-pipeline-count { margin-bottom: .7rem; color: var(--pk-muted); font-size: .88rem; }
.pk-pipeline-announcement { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.pk-pipeline-row { border-top: 1px solid var(--pk-line); }
.pk-quote { min-width: 0; padding: .85rem 0; overflow-wrap: anywhere; }
.pk-pipeline-list .pk-quote { display: grid; grid-template-columns: minmax(0,1fr) minmax(0,1fr); gap: .75rem 1.25rem; align-items: start; }
.pk-quote-ref { display: flex; flex-wrap: wrap; align-items: center; gap: .35rem .65rem; }
.pk-quote-ref a { display: inline-flex; align-items: center; min-height: 2.75rem; font-weight: 650; }
.pk-quote-meta, .pk-quote-controls { display: grid; gap: .35rem; }
.pk-pipeline-list .pk-quote-controls { grid-template-columns: repeat(auto-fit,minmax(min(100%,8rem),1fr)); gap: .7rem; }
.pk-quote-save { grid-column: 1 / -1; font-size: .88rem; display: flex; align-items: center; gap: .5rem; flex-wrap: wrap; }
.pk-quote-save[data-phase="saved"] { color: var(--pk-muted); }
.pk-error { color: var(--pk-error); }
.pk-board { display: flex; gap: .8rem; overflow-x: auto; align-items: flex-start; padding-bottom: 1rem; }
.pk-col { flex: 0 0 min(16rem,84vw); min-width: 0; background: var(--pk-card); border-radius: 1rem; padding: .75rem; }
.pk-col-head { display: flex; align-items: center; justify-content: space-between; gap: .35rem; font-weight: 650; }
.pk-col-body { min-height: 4rem; }
.pk-col-over { outline: 2px solid var(--pk-accent); outline-offset: -2px; }
.pk-col .pk-quote { border-top: 1px solid var(--pk-line); }
.pk-col .pk-quote[draggable="true"] { cursor: grab; }
.pk-activity li { display: flex; flex-wrap: wrap; align-items: center; gap: .5rem; padding: .7rem 0; border-bottom: 1px solid var(--pk-line); }
.pk-activity-main { display: grid; flex: 1 1 13rem; min-width: 0; overflow-wrap: anywhere; }
.pk-activity-main a { font-weight: 600; }
@media (max-width: 42rem) {
  .pk-follow-row { grid-template-columns: minmax(0,1fr) auto; }
  .pk-follow-row > div { grid-column: 1 / -1; }
  .pk-follow-row > .pk-sla { grid-column: 1 / -1; justify-self: start; }
  .pk-pipeline-list .pk-quote { grid-template-columns: minmax(0,1fr); }
}
@media (max-width: 42rem) {
  .pk-queue-list li { grid-template-columns: minmax(0,1fr) auto; }
  .pk-queue-age { grid-column: 1 / -1; grid-row: 2; padding-bottom: .35rem; }
  .pk-queue-list .pk-export { grid-column: 2; grid-row: 1; }
}

/* Attention strip: the first thing staff read on the dashboard. */
.pk-attention { margin-top: 1.4rem; padding: 1rem 1.1rem; border: 1px solid var(--pk-line); border-radius: 1rem; background: var(--pk-card); }
.pk-wrap .pk-attention-title { font-size: 1rem; font-weight: 700; margin-bottom: .6rem; }
.pk-attention-list { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr)); gap: .6rem; list-style: none; padding: 0; }
.pk-attention-list a { display: flex; flex-direction: column; gap: .15rem; min-height: 2.75rem; padding: .6rem .8rem; border-radius: .75rem; border: 1px solid var(--pk-line); text-decoration: none; }
.pk-attention-list a:hover { text-decoration: underline; }
.pk-attention-list strong { font-size: 1.7rem; line-height: 1.1; font-variant-numeric: tabular-nums; }
.pk-attention-list span { color: var(--pk-muted); font-size: .88rem; }
.pk-attention-amber a { border-color: var(--pk-accent); border-width: 2px; }
.pk-attention-red a { border-color: var(--pk-error); border-width: 2px; }
.pk-attention-red strong { color: var(--pk-error); }
/* SLA chips: text plus a shape cue, not colour alone. */
.pk-sla { display: inline-flex; align-items: center; gap: .35rem; font-size: .8rem; font-weight: 600; white-space: nowrap; }
.pk-sla::before { content: ""; width: .55rem; height: .55rem; border-radius: 999px; background: var(--pk-line); }
.pk-sla-amber::before { background: var(--pk-accent); }
.pk-sla-red { color: var(--pk-error); }
.pk-sla-red::before { background: var(--pk-error); border-radius: 0; }
.pk-age-late { color: var(--pk-error); font-weight: 650; }
.pk-wrap .pk-stage-help { color: var(--pk-muted); font-size: .85rem; }
.pk-next-step { min-height: 2.75rem; border: 0; border-radius: .65rem; padding: .5rem .8rem; background: var(--pk-ink); color: var(--pk-paper); font-weight: 650; text-align: center; }
.pk-next-step:disabled { opacity: .6; cursor: progress; }
.pk-quote-name { font-size: 1.05rem; overflow-wrap: anywhere; }
.pk-contact { color: var(--pk-ink); font-weight: 600; text-decoration: underline; text-underline-offset: .2em; min-height: 2.75rem; display: inline-flex; align-items: center; overflow-wrap: anywhere; }
.pk-pipeline-stage { display: grid; gap: .35rem; min-width: 0; font-size: .88rem; }
.pk-pipeline-stage select { min-height: 2.75rem; border: 1px solid var(--pk-line); border-radius: .65rem; padding: .5rem .65rem; color: var(--pk-ink); background: var(--pk-card); }
.pk-col-help { margin-top: .35rem; color: var(--pk-muted); font-size: .8rem; line-height: 1.35; }
.pk-pipeline-list .pk-quote-controls > :is(.pk-stage-help, .pk-next-step) { grid-column: 1 / -1; }
.pk-activity .pk-type { font-weight: 600; }
.pk-pipeline-count { margin-bottom: .7rem; }
.pk-wrap .pk-sub a { font-weight: 600; }
.pk-nav a.pk-nav-external { color: var(--pk-muted); }
`;
