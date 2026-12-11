import type { WorkspaceView } from '../../api/contracts';

// Loaded only when a page guide is opened, to keep help copy out of the
// first page load. Each entry is [Swedish, English].
type Copy = readonly [sv: string, en: string];

export const pageGuides = {
  automation: [
    'Välj en utlösare, eventuella villkor och en åtgärd. Körloggen visar utförda, överhoppade och misslyckade regler.',
    'Choose a trigger, optional conditions and an action. The run log shows applied, skipped and failed rules.',
  ],
  data: [
    'Välj en fil med högst 200 uppgifter. Granska fältkoppling, statusar och varningar innan importen. Kontoexport finns under profilinställningar. Ägare och administratörer kan läsa granskningsloggen.',
    'Choose a file with up to 200 tasks. Review field mapping, states and warnings before importing. Account export is in profile preferences. Owners and admins can read the audit log.',
  ],
  dashboard: [
    'Välj widgets och ordna dem med knapparna i Anpassa dashboard. Layouten sparas bara för dig och det valda projektet. Sprintvalet styr burndown och sprintmål; övriga widgets visar projektet. Diagrammens datatabeller ger samma information utan grafik.',
    'Choose widgets and reorder them with the controls in Customize dashboard. The layout is saved only for you and this project. Sprint selection affects burndown and sprint goal; other widgets cover the project. Chart data tables offer the same information without graphics.',
  ],
  time: [
    'Logga minuter manuellt eller starta en timer på en uppgift. Jämför uppskattat mot faktiskt och exportera rapporten. Välj en sprint för att ange tillgänglighet och frånvaro och se var planerat arbete överskrider kapaciteten. Vardagar räknas; helgdagar behöver anges som frånvaro.',
    'Log minutes manually or start a task timer. Compare estimates with actual time and export the report. Choose a sprint to enter availability and absence and see where committed work exceeds capacity. Weekdays count; enter public holidays as days off.',
  ],
  poker: [
    'Välj en berättelse och en kortlek. Varje deltagare röstar dolt. Spelledaren, ägaren eller en administratör avslöjar rösterna, startar en ny runda vid oenighet och sparar överenskomna poäng på berättelsen. Läsbehörighet ger möjlighet att följa sessionen.',
    'Choose a story and a deck. Participants vote privately. The facilitator, owner or admin reveals the votes, starts another round after disagreement and saves the agreed story points. Viewers can watch the session.',
  ],
  fields: [
    'Ägare och administratörer kan lägga till upp till 20 extra fält för projektet. Ange värden via uppgiftens anpassade fält och använd dem i tavlans filter, sökningen och CSV-exporten. Projektets medlemmar kan läsa fälten; arkiverade projekt är skrivskyddade.',
    'Owners and administrators can add up to 20 extra fields to a project. Fill values through a task’s custom fields, then use them in board filters, search and CSV export. Project members can read fields; archived projects are read-only.',
  ],
  forecast: [
    'Jämför 50, 85 och 95 procent av simulerade utfall för leveransdatum och mängder. Historiska veckor eller sprintar dras 10 000 gånger. Litet underlag, förändrad kapacitet och arbete som inte delats upp kan göra prognosen missvisande; läs varningarna.',
    'Compare 50, 85 and 95 percent of simulated outcomes for delivery dates and quantities. Historical weeks or sprints are sampled 10,000 times. Small samples, changed capacity and work not yet broken down can make forecasts misleading; read the warnings.',
  ],
  flow: [
    'Följ hur arbetet rör sig mellan kolumner. Jämför avslutade uppgifters tider med pågående arbete och sätt rådgivande WIP-gränser. Statistiska signaler hjälper er att undersöka variation; de bevisar inte att processen eller historiken är fel.',
    'Follow work across columns. Compare completed-task durations with aging work and set advisory WIP limits. Statistical signals invite investigation; they do not prove that the process or history is wrong.',
  ],
  roadmap: [
    'Samla stories i epics och se planerade datum, sprintar och beroenden. En pil betyder att den första uppgiften måste vara klar före den andra. PERT använder tre uppskattningar i arbetsdagar; sannolikheten är ungefärlig och visas först när arbetet är uppdelat och uppskattat.',
    'Group stories into epics and see planned dates, sprints and dependencies. An arrow means the first task must finish before the second. PERT uses three estimates in working days; probability is approximate and appears only when work is broken down and estimated.',
  ],
  overview: [
    'Välj först ett projekt. Skapa berättelser i backloggen, planera dem i sprintar och följ uppgifternas status på tavlan. Översikten visar hur arbetet går i det valda projektet.',
    'Choose a project first. Create stories in the backlog, plan them into sprints and track task status on the board. The overview summarises the selected project.',
  ],
  projects: [
    'Skapa ett projekt för ett gemensamt mål, till exempel en inloggningssida. Välj projektet för att arbeta i det. Ägare och administratörer kan lägga till registrerade teammedlemmar.',
    'Create a project for a shared goal, such as a login page. Select it to work in it. Owners and admins can add registered team members.',
  ],
  backlog: [
    'Lägg till önskade resultat som berättelser. Skriv acceptanskriterier som visar när resultatet är klart. Produktbacklog betyder att berättelsen ännu inte är planerad i en sprint.',
    'Add desired outcomes as stories. Write acceptance criteria that show when each outcome is ready. Product backlog means the story has not been scheduled into a sprint.',
  ],
  sprints: [
    'Skapa en tidsperiod och ett tydligt sprintmål. Planera berättelser via backloggen; deras uppgifter följer med. Bara en sprint per projekt kan vara aktiv samtidigt.',
    'Create a time period and a clear sprint goal. Plan stories through the backlog; their tasks follow them. Only one sprint per project can be active at a time.',
  ],
  tasks: [
    'Dela upp berättelser i konkreta arbetssteg. Flytta uppgifter från Att göra via Pågår och Granskning till Klart. Obligatoriska checklistesteg måste vara klara före Klart. Filtren ändrar bara vad som visas.',
    'Break stories into concrete steps. Move tasks from To Do through In Progress and Review to Done. Required checklist steps must be complete before Done. Filters only change what is shown.',
  ],
  metrics: [
    'Välj projekt och vid behov sprint. Poäng beskriver uppskattad arbetsmängd, inte timmar. Aktuella mått visar läget nu; avslutade sprintars leverans visar vad som var klart vid avslutet.',
    'Choose a project and optionally a sprint. Points describe estimated effort, not hours. Current metrics show the state now; completed-sprint delivery shows what was done at closure.',
  ],
  updates: [
    'Här visas vem som gjorde vad och när i projektet. Använd historiken för att följa förändringar. Bara ägare och administratörer kan redigera eller radera uppdateringar.',
    'See who did what and when in the project. Use this history to follow changes. Only owners and admins can edit or delete updates.',
  ],
  profile: [
    'Fyll i hur teamet ska se ditt namn, din arbetsroll och din presentation. Arbetsrollen ger inga projektbehörigheter. Under Säkerhet kan du byta lösenord och hantera ditt konto.',
    'Set the name, job title and introduction your team sees. Your job title does not grant project permissions. Use Security to change your password and manage your account.',
  ],
  calendar: [
    'Kalendern visar uppgifter med slutdatum och projektets sprintperioder. Saknas en uppgift? Lägg till slutdatum i uppgiften och kontrollera att rätt projekt är valt.',
    'The calendar shows tasks with due dates and the project’s sprint periods. Missing a task? Add its due date and check that the correct project is selected.',
  ],
  retrospective: [
    'Välj sprinten ni vill följa upp. Skriv vad som gick bra, vad ni vill förbättra och konkreta åtgärder. Exempel: testa tillsammans tidigare i nästa sprint.',
    'Choose the sprint to review. Record what went well, what to improve and concrete actions. Example: test together earlier in the next sprint.',
  ],
  trash: [
    'Återställ sådant som togs bort av misstag. Återställ föräldraprojektet, sprinten eller berättelsen först om ett barn inte kan återställas. Permanent radering kan inte ångras och kräver ägarbehörighet.',
    'Restore work removed by mistake. Restore the parent project, sprint or story first if a child cannot be restored. Permanent deletion cannot be undone and requires owner permission.',
  ],
} satisfies Record<WorkspaceView, Copy>;
