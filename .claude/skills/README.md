# Designskills för Claude

Skills som Claude Code läser in automatiskt i det här repot. De ska användas vid alla ändringar av användargränssnittet.

| Mapp | Källa | Vad den gör |
| --- | --- | --- |
| `apple-hig/` | [dickwu/apple-design-skill](https://github.com/dickwu/apple-design-skill) @ `b3711d3` | Granskar och bygger gränssnitt efter Apples Human Interface Guidelines (123 sidor i `references/hig/`): tillgänglighet, typografi, färg, layout, navigering, komponenter, mörkt läge. Heter `apple-design` i originalet. |
| `apple-motion/` | [emilkowalski/skills](https://github.com/emilkowalski/skills) @ `5feb474` | Apples principer för design och fysisk, flytande rörelse (från WWDC-talks), översatta till webben. Heter `apple-design` i originalet. |
| övriga mappar | [emilkowalski/skills](https://github.com/emilkowalski/skills) @ `5feb474` | Emil Kowalskis skills för animation, gester, layoutskiften, UI-bibliotek m.m. Börja med `ask-emil` om du är osäker på vilken som passar. |

De två `apple-design`-mapparna har döpts om till `apple-hig` och `apple-motion` så att namnen inte krockar. I `ask-emil` är hänvisningen ändrad på samma sätt. I övrigt är filerna oförändrade. Från dickwu-repot är bara skillens egna filer med (inte evals, tester eller pluginfiler).

## Licens

Båda källorna är MIT-licensierade; licensen ligger i varje skillmapp. Skillsen är inofficiella och inte från Apple. Texten i `apple-hig/references/hig/` är Apples egen riktlinjetext från developer.apple.com, ägs av Apple och omfattas inte av MIT-licensen (se `apple-hig/NOTICE.md`).

## Uppdatera

Hämta källrepona på nytt, kopiera in mapparna enligt tabellen och upprepa namnbytet (`name:` i `SKILL.md`) och ändringen i `ask-emil`.
