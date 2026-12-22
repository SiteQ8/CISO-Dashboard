<!-- logo -->
<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="website/about/logo-dark.svg">
    <img src="website/about/logo.svg" height="84" alt="CISO Dashboard">
  </picture>
</p>
<!-- /logo -->

# CISO Dashboard

A first dashboard for whoever answers for security. Overall risk, incidents, vulnerabilities, alerts, vendors, compliance and the risk register are on one page, and a small API feeds it. It shows sample figures until you connect your own.

![The top of the dashboard: overall risk, incidents by week and the vulnerabilities to fix first](assets/screenshots/overview.webp)

The figures in the picture, in `website/data` and behind the API are samples of a fictional organization. The CVE numbers in them start with CVE-0000 and do not exist.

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

- There is no sign in and there are no users. Put your own in front of it before anyone else can reach it with real figures.
- It has no connectors and keeps no history. It shows what your files or functions return.

<!-- about -->
## The author and the book

<a href="https://cyberingulf.3li.info/"><img src="website/about/books-en.webp" width="360" align="right" alt="The two books standing side by side, the English textbook in front and the Arabic reference behind it"></a>

CISO Dashboard is by [Ali AlEnezi](https://3li.info), a senior security architect in Kuwait who leads security architecture at one of the largest financial institutions in the country and chairs cybersecurity risk committees in the financial sector in Kuwait and the Arabian Gulf.

Its information is used to update his textbook, [Cybersecurity in the Gulf](https://cyberingulf.3li.info/). Every figure on the dashboard has a file of its own. When a regulator starts asking for a new one, its file is added here, and then an example of it goes into the chapter that explains it. It adds:

- A risk register sorted by score, where every risk has an owner and a date, and the late ones show (chapter 5, Principles of Security Engineering and Risk)
- The open vulnerabilities with the age of each, beside the share of devices patched every month (chapter 8, Network and Cloud Security, Residency and Sovereignty)
- Incidents week by week with the critical ones marked, next to the time to detect and to respond (chapter 19, Security Operations, Threat Intelligence and Incident Response)

<br clear="both">

<div dir="rtl">

## عن الأداة والكتاب

<a href="https://gulfcyber.3li.info/"><img src="website/about/books-ar.webp" width="360" align="left" alt="الكتابان واقفان جنبا إلى جنب، المرجع العربي في الأمام والكتاب الإنجليزي خلفه"></a>

لوحة متابعة أولى لمن يتولى أمن المعلومات في مؤسسته، صفحة واحدة فيها المخاطر والحوادث والثغرات والموردون، ومعها واجهة برمجية تغذيها بأرقام المؤسسة.

أعدها [علي العنزي](https://3li.info)، وهو مهندس وقيادي في أمن المعلومات يقود هندسة الأمن في إحدى كبرى المؤسسات المالية في الكويت، ويرأس لجانا لمخاطر الأمن السيبراني في القطاع المالي في الكويت والخليج العربي.

تستخدم معلومات الأداة في تحديث كتابه [«المرجع الخليجي الشامل في الأمن السيبراني»](https://gulfcyber.3li.info/).

لكل رقم في اللوحة ملف مستقل، فإذا طلبت الجهات التنظيمية رقما جديدا أضيف ملفه إلى اللوحة، ثم أضيف مثاله إلى الفصل الذي يشرحه.

- سجل مخاطر مرتب بالدرجة، لكل خطر فيه مالك وموعد، ويظهر فيه ما فات موعده (الفصل 3، إدارة المخاطر)
- الثغرات غير المعالجة ومدة بقاء كل منها، وبجانبها نسبة الأجهزة المحدثة في كل شهر (الفصل 8، أمن الأنظمة ونقاط النهاية)
- الحوادث أسبوعا بأسبوع ونصيب الحرجة منها، مع زمن الاكتشاف وزمن الاستجابة (الفصل 14، مراقبة الأمن والعمليات الأمنية)

<br clear="both">

</div>
<!-- /about -->

## License

MIT, see [LICENSE](LICENSE).
