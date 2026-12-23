# <img src="website/about/mark.svg" width="36" height="36" alt="" align="center"> CISO Dashboard

<!-- film -->
![Ten seconds of the dashboard: the incidents, an old flaw in the identity provider, the vendor with the highest risk, and the risk register sorted by date](about/flow.gif)

Risks, incidents and vendors on one page, with your own figures.

**[How it works](https://github.3li.info/ciso-dashboard/)** | [بالعربية](#بالعربية)
<!-- /film -->

A first dashboard for whoever answers for security, with a small API behind it. It shows sample figures until you put in your own.

The figures in the film, in `website/data` and behind the API are samples of a fictional organization. The CVE numbers in them start with CVE-0000 and do not exist.

## What is on the page

| Part | What it shows | Sample file | Endpoint |
| --- | --- | --- | --- |
| Overall risk | Risk from 0 to 100, open findings, fixes inside the deadline, time to detect and to respond | `kpis.json` | `/kpis` |
| Incidents by week | The last twelve weeks, with the critical ones marked | `incidents.json` | `/incidents` |
| Vulnerabilities to fix first | Known exploits first, then the highest score, with the age of each | `vulns_top.json` | `/vulns/top` |
| Alerts that fire most | Counts over a day and over a week | `alerts_top.json` | `/alerts/top` |
| Devices patched in time | The share of devices, month by month | `patch_coverage.json` | `/patch/coverage` |
| Vendors by risk | Score, tier, open issues and the date of the last assessment | `thirdparty.json` | `/thirdparty` |
| Compliance | The average of each framework and its weakest part | `compliance.json` | `/compliance` |
| Risk register | Likelihood times impact, the owner and the date set for each risk | `risk_register.json` | `/risk/register` |

A click on the head of a column sorts the table. The page also prints, or saves as a PDF, from the print window of the browser.

## Run it

With Docker:

```bash
docker compose up --build
```

The page is at http://localhost:8080 and the API at http://localhost:8000. Both answer on this computer only.

Without Docker, start the API:

```bash
cd backend
python -m venv .venv && source .venv/bin/activate  # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app:app --port 8000
```

and the page in a second terminal:

```bash
cd website
python -m http.server 8080
```

The page asks the API first. If nothing answers on port 8000 it says so and reads the sample files. The menu at the top switches between the two.

## Show your own figures

- **Without the API:** replace the files in `website/data` and keep the names of their fields. The page then works from any web server.
- **With the API:** each function in `backend/sample_metrics.py` returns one part of the page. Replace its body with a query to your SIEM, scanner or register, and keep the shape of what it returns.

Then set `sample` to `false` in what `/kpis` returns, and the note about sample figures goes from the top of the page.

[docs/API.md](docs/API.md) lists the endpoints, [docs/METRICS.md](docs/METRICS.md) says what each figure means, and [docs/CONFIGURATION.md](docs/CONFIGURATION.md) lists what can be set.

## Limits

- There is no sign-in and there are no users. Put your own in front of it before anyone else can reach it with real figures.
- It has no connectors and keeps no history. It shows what your files or functions return.

<!-- about -->
## In my textbook

<a href="https://cyberingulf.3li.info/"><img src="website/about/books-en.webp" width="280" align="right" alt="The two books standing side by side, the English textbook in front and the Arabic reference behind it"></a>

Chapter 5 of my textbook, [Cybersecurity in the Gulf](https://cyberingulf.3li.info/), prints three entries from a Gulf risk register, and each names the local condition that makes the risk real. They are good first records for the register of the dashboard.

CISO Dashboard is the work of [Ali AlEnezi](https://3li.info), a senior security architect in Kuwait. [My other tools](https://github.3li.info/)

<br clear="both">

<div dir="rtl">

## بالعربية

<!-- film-ar -->
المخاطر والحوادث والموردون في صفحة واحدة بأرقام مؤسستك.

**[شرحها](https://github.3li.info/ciso-dashboard/ar/)**
<!-- /film-ar -->

<a href="https://gulfcyber.3li.info/"><img src="website/about/books-ar.webp" width="280" align="left" alt="الكتابان واقفان جنبا إلى جنب، المرجع العربي في الأمام والكتاب الإنجليزي خلفه"></a>

يقول فصل إدارة المخاطر في كتابي [«المرجع الخليجي الشامل في الأمن السيبراني»](https://gulfcyber.3li.info/) إن المصفوفة قد تساوي بين خطر يقع كل أسبوع بخسارة صغيرة وخطر يقع مرة في العقد بخسارة مدمرة، وفي سجل اللوحة أربعة مخاطر درجتها كلها 12 وليست سواء.

&rlm;CISO Dashboard من عمل [علي العنزي](https://3li.info)، وهو مهندس وقيادي في أمن المعلومات في الكويت، و[هذه بقية أدواتي](https://github.3li.info/ar/).

<br clear="both">

</div>
<!-- /about -->

## License

MIT, see [LICENSE](LICENSE).
