# Translation review

Nothing here was silently rewritten. "Current" is what the app shows on this branch. Status **needs Meseret** means a native speaker must approve or replace the wording; Tigrigna also needs a Tigrigna speaker.

| Key | English | Current Amharic | Proposed Amharic | Current Tigrigna | Proposed Tigrigna | Reason | Status |
|---|---|---|---|---|---|---|---|
| `money.owedToYou` | Owed to you | ከደንበኞች የሚጠበቅ | (same) | ካብ ዓማዊል ዝጽበ | (same) | New. Replaces "Customer Debts" (Home, shown with a minus) and "ጠቅላላ የሚፈለግ" (Debts). Must read as money the shop will receive, not money the shop owes. | needs Meseret |
| `entries.tabFunding` | Funding | ተጨማሪ ገንዘብ (was የገንዘብ ድጋፍ) | (same) | ተወሳኺ ገንዘብ (was ናይ ገንዘብ ደገፍ) | (same) | "ድጋፍ/ደገፍ" means aid or support. Reports already said "ተጨማሪ ገንዘብ"; now one word everywhere. | needs Meseret |
| `reports.fundingIn` / `reports.fundingOut` | Funding In / Out | የገባ / የተመለሰ ተጨማሪ ገንዘብ | (same) | ዝኣተወ / ዝተመልሰ ተወሳኺ ገንዘብ (was … ወፍሪ) | (same) | "ወፍሪ" means investment. | needs Meseret |
| `reports.custom` | Custom range | የተወሰነ ጊዜ (was ብጁ) | (same) | ዝተወሰነ ግዜ (was ፍሉይ) | (same) | "ብጁ" sounds odd; Entries already used "የተወሰነ ጊዜ". | needs Meseret |
| `debts.totalOwed` | Total Owed | ጠቅላላ የሚፈለግ | — | ጠቕላላ ዝድለ | — | No longer shown (replaced by `money.owedToYou`). "የሚፈለግ" reads as "what is wanted/needed". | info |
| `categories.costOfGoods` | Cost of Goods | የዕቃ ግዢ | (same) | ዕድጊት ኣቑሑ | (same) | Seeded categories were shown in English. Shown translated in the app and exports; a renamed or user-made category keeps its own name. | needs Meseret |
| `categories.equb` | Equb | ዕቁብ | (same) | ዕቑብ | (same) | Normal word. | needs Meseret |
| `categories.homeNecessities` | Home Necessities | የቤት ፍጆታ | (same) | ናይ ገዛ ኣድላዪ ነገራት | (same) | | needs Meseret |
| `categories.debtPayment` | Debt payment | የዕዳ ክፍያ | (same) | ክፍሊት ዕዳ | (same) | | needs Meseret |
| `brand.name` | Hisab Mezgeb | ሒሳብ መዝገብ | (same) | ሒሳብ መዝገብ | (same) | Header, auth screens, landing page and browser title. The installed-app label (manifest `name`) stays "Hisab Mezgeb": the manifest has one name for all languages. An Amharic name there would show as "ሒሳብ መዝገብ" under the icon for every user, including English ones. | needs owner decision |
| `common.offlineBanner` | Offline | ኢንተርኔት የለም (was "offline") | (same) | ኢንተርኔት የለን (was "Offline") | (same) | English word on the Amharic/Tigrigna banner. | needs Meseret |
| `debts.paymentMaxError` | …(ETB {{balance}})… | …(ብር {{balance}})… | (same) | …(ብር {{balance}})… | (same) | Currency shown as ብር like everywhere else. | fixed |
| `settings.theme` | Theme | ገጽታ (ቴም) | — | ገጽታ (was "ተማ (Theme)") | (same) | English word in Tigrigna. | needs Tigrigna speaker |
| `save.*` | Income saved / No internet. This cannot be saved yet. | {{kind}} ተመዝግቧል / ኢንተርኔት የለም። ይህ ገና ሊመዘገብ አይችልም። | (same) | {{kind}} ተመዝጊቡ / ኢንተርኔት የለን። እዚ ገና ክምዝገብ ኣይክእልን። | (same) | New (WP3). | needs Meseret |
| `pwa.iosInstallInstructions` | … "Add to Home Screen" … | contains English "Add to Home Screen" | keep | same | keep | It quotes the iOS menu item, which is English on most phones. | info |

**Tigrigna:** every Tigrigna string in the app still needs a native Tigrigna check.

## Calendar (WP10)

| Item | Amharic | Tigrigna | English | Status |
|---|---|---|---|---|
| Ethiopian months | መስከረም, ጥቅምት, ኅዳር, ታኅሣሥ, ጥር, የካቲት, መጋቢት, ሚያዝያ, ግንቦት, ሰኔ, ሐምሌ, ነሐሴ, ጳጉሜን | መስከረም, ጥቅምቲ, ሕዳር, ታሕሳስ, ጥሪ, ለካቲት, መጋቢት, ሚያዝያ, ግንቦት, ሰነ, ሓምለ, ነሓሰ, ጳጉሜን | Meskerem … Pagume | needs Meseret |
| Era | ዓ.ም | ዓ.ም | E.C. | needs Meseret |
| Gregorian months | ጃንዋሪ … ዲሴምበር | ጥሪ … ታሕሳስ (Eritrean usage) | January … December | needs Meseret / Tigrigna speaker |
| `settings.calendar*`, `date.day/month/year` | የቀን መቁጠሪያ, የኢትዮጵያ, ግሪጎሪያን, ቀን, ወር, ዓመት | ዓውደ ኣዋርሕ, ናይ ኢትዮጵያ, ግሪጎርያን, መዓልቲ, ወርሒ, ዓመት | | needs Meseret |

Month tables live in `frontend/src/lib/calendar/index.ts` and `backend/src/utils/ethiopicCalendar.ts`; change both together.

## Redesign: new and changed texts

Every text below was written during the redesign. **No native speaker has read any of it.** If a table above shows an older text for the same key, this one is what the app shows now. 256 texts.

### nav

| Key | English | Current Amharic | Proposed Amharic | Current Tigrigna | Proposed Tigrigna | Reason | Status |
|---|---|---|---|---|---|---|---|
| `nav.entries` | Entries | መዝገብ (was ምዝገባዎች) | (same) | መዝገብ (was መዝገባት) | (same) | Changed | needs Meseret |
| `nav.reports` | Reports | ሪፖርት (was ሪፖርቶች) | (same) | ጸብጻብ (was ጸብጻባት) | (same) | Changed | needs Meseret |
| `nav.bottom` | Bottom Navigation | የታች ማውጫ | (same) | ናይ ታሕቲ መምርሒ | (same) | New | needs Meseret |

### auth

| Key | English | Current Amharic | Proposed Amharic | Current Tigrigna | Proposed Tigrigna | Reason | Status |
|---|---|---|---|---|---|---|---|
| `auth.loginTitle` | Log in to your book | ወደ መዝገብዎ ይግቡ (was ግባ) | (same) | ናብ መዝገብኩም እተዉ (was እቶ) | (same) | Changed | needs Meseret |
| `auth.registerTitle` | Create a new account | አዲስ መለያ ይክፈቱ (was መለያ ፍጠር) | (same) | ሓድሽ ኣካውንት ክፈቱ (was ሕሳብ ፍጠር) | (same) | Changed | needs Meseret |
| `auth.loginButton` | Log in | ይግቡ (was ግባ) | (same) | እተዉ (was እቶ) | (same) | Changed | needs Meseret |
| `auth.loginButtonLoading` | Logging in... | በመግባት ላይ... | (same) | ይኣቱ ኣሎ... (was ኣብ ምእታው...) | (same) | Changed | needs Meseret |
| `auth.registerButton` | Create account | መለያ ይክፈቱ (was መለያ ፍጠር) | (same) | ኣካውንት ክፈቱ (was ሕሳብ ፍጠር) | (same) | Changed | needs Meseret |
| `auth.registerButtonLoading` | Creating account... | መለያው በመከፈት ላይ... (was መለያ በመፍጠር ላይ...) | (same) | ኣካውንት ይኽፈት ኣሎ... (was ሕሳብ ኣብ ምፍጣር...) | (same) | Changed | needs Meseret |
| `auth.noAccountPrompt` | New here? | እዚህ አዲስ ነዎት? (was መለያ የለዎትም?) | (same) | ኣብዚ ሓድሽ ዲኹም? (was ሕሳብ የብልካን ድዩ?) | (same) | Changed | needs Meseret |
| `auth.haveAccountPrompt` | Already have an account? | ከዚህ በፊት መለያ ከፍተዋል? (was መለያ አለዎት?) | (same) | ቅድሚ ሕጂ ኣካውንት ከፊትኩም ዲኹም? (was ሕሳብ ኣለካ ድዩ?) | (same) | Changed | needs Meseret |
| `auth.registerLink` | Create a new account | አዲስ መለያ ይክፈቱ (was ተመዝገብ) | (same) | ሓድሽ ኣካውንት ክፈቱ (was ተመዝገብ) | (same) | Changed | needs Meseret |
| `auth.loginLink` | Log in | ይግቡ (was ግባ) | (same) | እተዉ (was እቶ) | (same) | Changed | needs Meseret |
| `auth.errorPhoneRequired` | This phone number is not right. Write all 10 digits, for example 0911 22 33 44. | ስልክ ቁጥሩ ትክክል አይደለም። ሁሉንም 10 ቁጥሮች ይጻፉ፣ ለምሳሌ 0911 22 33 44። (was ትክክለኛ የስልክ ቁጥር ያስገቡ) | (same) | እቲ ቁጽሪ ስልኪ ቅኑዕ ኣይኮነን። ኩሎም 10 ቁጽርታት ጽሓፉ፣ ንኣብነት 0911 22 33 44። (was ቅኑዕ ቁጽሪ ተሌፎን ኣእቱ) | (same) | Changed | needs Meseret |
| `auth.errorPasswordRequired` | Write your password. | የይለፍ ቃልዎን ይጻፉ። (was የይለፍ ቃል ያስፈልጋል) | (same) | መሕለፊ ቃልኩም ጽሓፉ። (was መሕለፊ ቃል የድሊ እዩ) | (same) | Changed | needs Meseret |
| `auth.errorPasswordMin` | The password is too short. Write at least 8 letters or numbers. | የይለፍ ቃሉ አጭር ነው። ቢያንስ 8 ፊደል ወይም ቁጥር ይጻፉ። (was የይለፍ ቃል ቢያንስ 8 ፊደላት መሆን አለበት) | (same) | እቲ መሕለፊ ቃል ሓጺር እዩ። እንተወሓደ 8 ፊደል ወይ ቁጽሪ ጽሓፉ። (was መሕለፊ ቃል ውሑዱ 8 ፊደላት ክኸውን ኣለዎ) | (same) | Changed | needs Meseret |
| `auth.errorLoginFailed` | The phone number or password is not right. Check both and try again. | ስልክ ቁጥሩ ወይም የይለፍ ቃሉ ትክክል አይደለም። ሁለቱንም አይተው እንደገና ይሞክሩ። (was የስልክ ቁጥር ወይም የይለፍ ቃል ትክክል አይደለም) | (same) | ቁጽሪ ስልኪ ወይ መሕለፊ ቃል ቅኑዕ ኣይኮነን። ክልቲኡ ርኢኹም ደጊምኩም ፈትኑ። (was ቁጽሪ ተሌፎን ወይ መሕለፊ ቃል ግጉይ እዩ) | (same) | Changed | needs Meseret |
| `auth.errorRegisterFailed` | This phone number already has an account. If it is yours, log in. | በዚህ ስልክ ቁጥር ከዚህ በፊት መለያ ተከፍቷል። የእርስዎ ከሆነ ይግቡ። (was ይህ የስልክ ቁጥር አስቀድሞ ተመዝግቧል) | (same) | በዚ ቁጽሪ ስልኪ ቅድሚ ሕጂ ኣካውንት ተኸፊቱ እዩ። ናትኩም እንተኾይኑ እተዉ። (was እዚ ቁጽሪ ተሌፎን ቅድሚ ሕጂ ተመዝጊቡ እዩ) | (same) | Changed | needs Meseret |
| `auth.errorRateLimited` | Too many tries. Wait 15 minutes, then try again. | ብዙ ጊዜ ተሞክሯል። 15 ደቂቃ ቆይተው እንደገና ይሞክሩ። (was ሙከራዎች በዝተዋል። እባክዎ ጥቂት ደቂቃዎች ይጠብቁ።) | (same) | ብዙሕ ግዜ ተፈቲኑ። 15 ደቒቕ ጸኒሕኩም ደጊምኩም ፈትኑ። (was ፈተነታት በዚሑ። በጃኹም ቁሩብ ደቓይቕ ተጸበዩ።) | (same) | Changed | needs Meseret |
| `auth.errorNetwork` | Could not connect. Check your internet and try again. | መገናኘት አልተቻለም። ኢንተርኔትዎን አይተው እንደገና ይሞክሩ። (was የኢንተርኔት ግንኙነት የለም። ኢንተርኔትዎን አረጋግጠው እንደገና ይሞክሩ።) | (same) | ክራኸብ ኣይከኣለን። ኢንተርኔትኩም ርኢኹም ደጊምኩም ፈትኑ። (was ናይ ኢንተርኔት ርክብ የለን። ኢንተርኔትኩም ኣረጋጊጽኩም ደጊምኩም ፈትኑ።) | (same) | Changed | needs Meseret |
| `auth.errorGeneric` | That did not work, the problem is on our side. Wait a little and try again. | አልተሳካም፣ ችግሩ ከእኛ በኩል ነው። ጥቂት ቆይተው እንደገና ይሞክሩ። (was ስህተት ተከስቷል። እባክዎ እንደገና ይሞክሩ።) | (same) | ኣይሰርሐን፣ እቲ ጸገም ካብ ወገንና እዩ። ቁሩብ ጸኒሕኩም ደጊምኩም ፈትኑ። (was ጌጋ ኣጋጢሙ። በጃኹም ደጊምኩም ፈትኑ።) | (same) | Changed | needs Meseret |
| `auth.showPassword` | Show password | የይለፍ ቃሉን አሳይ (was የይለፍ ቃል አሳይ) | (same) | መሕለፊ ቃል ኣርኢ | (same) | Changed | needs Meseret |
| `auth.logOut` | Log out | ይውጡ (was ውጣ) | (same) | ውጽኡ (was ውጻእ) | (same) | Changed | needs Meseret |
| `auth.shopNameLabel` | Shop name | የሱቅዎ ስም (was የሱቅ ወይም የንግድ ስም) | (same) | ስም ድኳንኩም (was ስም ዱካን ወይ ንግዲ) | (same) | Changed | needs Meseret |
| `auth.loginWithThisNumber` | Log in with this number | በዚህ ቁጥር ይግቡ | (same) | በዚ ቁጽሪ እተዉ | (same) | New | needs Meseret |
| `auth.phoneExample` | Example: 0911 22 33 44 | ለምሳሌ፦ 0911 22 33 44 | (same) | ንኣብነት፦ 0911 22 33 44 | (same) | New | needs Meseret |
| `auth.passwordHelper` | At least 8 letters or numbers. Choose one you will remember. | ቢያንስ 8 ፊደል ወይም ቁጥር። የማይረሱትን ይምረጡ። | (same) | እንተወሓደ 8 ፊደል ወይ ቁጽሪ። ዘይትርስዕዎ ምረጹ። | (same) | New | needs Meseret |
| `auth.shopNameHelper` | Shown on your report files. It cannot be changed later. | በሪፖርት ሰነዶችዎ ላይ ይታያል። በኋላ መቀየር አይቻልም። | (same) | ኣብ ናይ ጸብጻብ ሰነዳትኩም ይርአ። ጸኒሕኩም ክትቅይርዎ ኣይከኣልን። | (same) | New | needs Meseret |
| `auth.errorPhoneEmpty` | Write your phone number. | ስልክ ቁጥርዎን ይጻፉ። | (same) | ቁጽሪ ስልክኹም ጽሓፉ። | (same) | New | needs Meseret |
| `auth.loginOffline` | No internet. You need internet to log in. | ኢንተርኔት የለም። ለመግባት ኢንተርኔት ያስፈልጋል። | (same) | ኢንተርኔት የለን። ንምእታው ኢንተርኔት የድሊ። | (same) | New | needs Meseret |
| `auth.registerOffline` | No internet. You need internet to create an account. | ኢንተርኔት የለም። መለያ ለመክፈት ኢንተርኔት ያስፈልጋል። | (same) | ኢንተርኔት የለን። ኣካውንት ንምኽፋት ኢንተርኔት የድሊ። | (same) | New | needs Meseret |
| `auth.notice.expired` | You were logged out after some time. Please log in again. Everything you saved is still there. | መግቢያዎ ጊዜው አልፏል። እንደገና ይግቡ። የመዘገቡት ሁሉ አለ። | (same) | ናይ ምእታው ግዜኹም ሓሊፉ። ደጊምኩም እተዉ። ዝመዝገብኩምዎ ኩሉ ኣሎ። | (same) | New | needs Meseret |
| `auth.notice.loggedOut` | You are logged out. Everything you saved is kept. | ወጥተዋል። የመዘገቡት ሁሉ ተቀምጧል። | (same) | ወጺእኩም ኣለኹም። ዝመዝገብኩምዎ ኩሉ ተቐሚጡ ኣሎ። | (same) | New | needs Meseret |
| `auth.notice.loggedOutOffline` | You are logged out on this phone. Everything you saved is kept. You need internet to log in again. | ከዚህ ስልክ ወጥተዋል። የመዘገቡት ሁሉ ተቀምጧል። እንደገና ለመግባት ኢንተርኔት ያስፈልጋል። | (same) | ካብዚ ስልኪ ወጺእኩም ኣለኹም። ዝመዝገብኩምዎ ኩሉ ተቐሚጡ ኣሎ። ደጊምኩም ንምእታው ኢንተርኔት የድሊ። | (same) | New | needs Meseret |
| `auth.notice.passwordChanged` | Your password is changed. Now log in with the new password. | የይለፍ ቃልዎ ተቀይሯል። አሁን በአዲሱ የይለፍ ቃል ይግቡ። | (same) | መሕለፊ ቃልኩም ተቐይሩ። ሕጂ በቲ ሓድሽ መሕለፊ ቃል እተዉ። | (same) | New | needs Meseret |
| `auth.book.title` | Your shop's daily money and debt book | የሱቅዎ የዕለት ገንዘብ እና የዕዳ መዝገብ | (same) | ናይ ድኳንኩም ናይ መዓልቲ ገንዘብን ዕዳን መዝገብ | (same) | New | needs Meseret |
| `auth.book.entries` | Income and expenses, day by day | የየቀኑ ገቢ እና ወጪ | (same) | ናይ መዓልቲ መዓልቲ ኣታዊን ወጻኢን | (same) | New | needs Meseret |
| `auth.book.entriesHint` | Write them down once every evening. | በየምሽቱ አንድ ጊዜ ይጻፉ። | (same) | ምሸት ምሸት ሓንሳብ ጽሓፉ። | (same) | New | needs Meseret |
| `auth.book.debts` | Debts | ዕዳዎች | (same) | ዕዳታት | (same) | New | needs Meseret |
| `auth.book.debtsHint` | Who took how much, and who paid. | ማን ምን ያህል እንደወሰደ እና እንደከፈለ። | (same) | መን ክንደይ ከም ዝወሰደን ከም ዝኸፈለን። | (same) | New | needs Meseret |
| `auth.book.reports` | Reports | ሪፖርት | (same) | ጸብጻብ | (same) | New | needs Meseret |
| `auth.book.reportsHint` | A summary of the week and the month, to read and to print. | የሳምንት እና የወር ማጠቃለያ፣ ለማየት እና ለማተም። | (same) | ናይ ሰሙንን ወርሕን መጠቃለሊ፣ ንምርኣይን ንምሕታምን። | (same) | New | needs Meseret |
| `auth.book.safe` | If your phone is lost, your book is not | ስልክዎ ቢጠፋም መዝገብዎ አለ | (same) | ስልክኹም እንተጠፍአ እውን መዝገብኩም ኣሎ | (same) | New | needs Meseret |
| `auth.book.safeHint` | Log in with your number on another phone or computer. | በሌላ ስልክ ወይም ኮምፒውተር በቁጥርዎ ይግቡ። | (same) | ብኻልእ ስልኪ ወይ ኮምፒተር ብቑጽርኹም እተዉ። | (same) | New | needs Meseret |
| `auth.forgotHint` | If you forgot your password, ask the person who set up the app for you. | የይለፍ ቃልዎን ከረሱ፣ መተግበሪያውን ያስጀመረልዎትን ሰው ይጠይቁ። | (same) | መሕለፊ ቃልኩም እንተረሲዕኩም፣ ነዚ መተግበሪ ዘጀመረልኩም ሰብ ሕተቱ። | (same) | New | needs Meseret |

### common

| Key | English | Current Amharic | Proposed Amharic | Current Tigrigna | Proposed Tigrigna | Reason | Status |
|---|---|---|---|---|---|---|---|
| `common.cancel` | Cancel | ይቅር | (same) | ይትረፍ (was ስረዝ) | (same) | Changed | needs Meseret |
| `common.close` | Close | ዝጋ | (same) | ዕጸው | (same) | New | needs Meseret |
| `common.edit` | Edit | አስተካክል | (same) | ኣስተኻኽል | (same) | New | needs Meseret |
| `common.saving` | Saving... | በመመዝገብ ላይ... | (same) | ይምዝገብ ኣሎ... | (same) | New | needs Meseret |

### pages

| Key | English | Current Amharic | Proposed Amharic | Current Tigrigna | Proposed Tigrigna | Reason | Status |
|---|---|---|---|---|---|---|---|
| `pages.entries` | Entries | መዝገብ (was ምዝገባዎች) | (same) | መዝገብ (was መዝገባት) | (same) | Changed | needs Meseret |

### settings

| Key | English | Current Amharic | Proposed Amharic | Current Tigrigna | Proposed Tigrigna | Reason | Status |
|---|---|---|---|---|---|---|---|
| `settings.theme` | Light and dark | ብርሃን እና ጨለማ (was ገጽታ (ቴም)) | (same) | ብርሃንን ጸላምን (was ገጽታ) | (same) | Changed | needs Meseret |
| `settings.themeHelper` | Dark is easier on the eyes at night. "Automatic" follows your phone or computer. | ጨለማው ማታ ለዓይን ይቀላል። "በራሱ" የስልክዎን ወይም የኮምፒውተርዎን ምርጫ ይከተላል። (was ብርሃን፣ ጨለማ ወይም የመሳሪያዎን ቅንብር ይምረጡ) | (same) | ጸላም ንምሸት ንዓይኒ ይቐልል። "ባዕሉ" ናይ ስልክኹም ወይ ኮምፒተርኩም ምርጫ ይኽተል። (was ብርሃን፣ ጸላም ወይ ናይ መሳርሒኹም ምረጹ) | (same) | Changed | needs Meseret |
| `settings.themeSystem` | Automatic | በራሱ (was የስርዓት) | (same) | ባዕሉ (was ናይ ሲስተም) | (same) | Changed | needs Meseret |
| `settings.calendarGregorian` | Gregorian | የፈረንጆች (was ግሪጎሪያን) | (same) | ናይ ፈረንጂ (was ግሪጎርያን) | (same) | Changed | needs Meseret |
| `settings.calendarHelper` | Dates are shown this way. Your records do not change. | ቀኖች በዚህ አቆጣጠር ይታያሉ። የመዘገቡት አይቀየርም። (was ቀኖች እንዴት እንደሚታዩ እና እንደሚገቡ) | (same) | ዕለታት በዚ ኣቆጻጽራ ይርኣዩ። ዝመዝገብኩምዎ ኣይቅየርን። (was ዕለታት ብኸመይ ከም ዝርኣዩን ዝኣትዉን) | (same) | Changed | needs Meseret |
| `settings.accountTitle` | Your account | የእርስዎ መለያ | (same) | ኣካውንትኩም | (same) | New | needs Meseret |
| `settings.shopName` | Shop name | የሱቅ ስም | (same) | ስም ድኳን | (same) | New | needs Meseret |
| `settings.changePassword` | Change password | የይለፍ ቃል ይቀይሩ | (same) | መሕለፊ ቃል ቀይሩ | (same) | New | needs Meseret |
| `settings.changePasswordHint` | After the change you log in again with the new password. | ከተቀየረ በኋላ በአዲሱ የይለፍ ቃል እንደገና ይገባሉ። | (same) | ምስ ተቐየረ በቲ ሓድሽ መሕለፊ ቃል ደጊምኩም ትኣትዉ። | (same) | New | needs Meseret |
| `settings.changingPassword` | Changing... | በመቀየር ላይ... | (same) | ይቕየር ኣሎ... | (same) | New | needs Meseret |
| `settings.currentPassword` | Current password | የአሁኑ የይለፍ ቃል | (same) | ናይ ሕጂ መሕለፊ ቃል | (same) | New | needs Meseret |
| `settings.newPassword` | New password | አዲሱ የይለፍ ቃል | (same) | ሓድሽ መሕለፊ ቃል | (same) | New | needs Meseret |
| `settings.errorCurrentEmpty` | Write your current password. | የአሁኑን የይለፍ ቃል ይጻፉ። | (same) | ናይ ሕጂ መሕለፊ ቃል ጽሓፉ። | (same) | New | needs Meseret |
| `settings.errorCurrentWrong` | The current password is not right. Try again. | የአሁኑ የይለፍ ቃል ትክክል አይደለም። እንደገና ይሞክሩ። | (same) | ናይ ሕጂ መሕለፊ ቃል ቅኑዕ ኣይኮነን። ደጊምኩም ፈትኑ። | (same) | New | needs Meseret |
| `settings.passwordUnsure` | The connection was lost, so we cannot tell if it changed. Try again. If the current one no longer works, log out and log in with the new one. | ግንኙነቱ ተቋርጧል፣ መቀየሩ አልተረጋገጠም። እንደገና ይሞክሩ። አሁን ያለው ካልሠራ፣ ወጥተው በአዲሱ ይግቡ። | (same) | ርክብ ተቋሪጹ፣ ምቕያሩ ኣይተረጋገጸን። ደጊምኩም ፈትኑ። ናይ ሕጂ እንተዘይሰሪሑ፣ ወጺእኩም በቲ ሓድሽ እተዉ። | (same) | New | needs Meseret |
| `settings.passwordOffline` | No internet. You need internet to change the password. | ኢንተርኔት የለም። የይለፍ ቃል ለመቀየር ኢንተርኔት ያስፈልጋል። | (same) | ኢንተርኔት የለን። መሕለፊ ቃል ንምቕያር ኢንተርኔት የድሊ። | (same) | New | needs Meseret |
| `settings.displayTitle` | Language and look | ቋንቋ እና መልክ | (same) | ቋንቋን መልክዕን | (same) | New | needs Meseret |
| `settings.appliesAtOnce` | What you choose works at once. | የመረጡት ወዲያውኑ ይሠራል። | (same) | ዝመረጽኩምዎ ብኡንብኡ ይሰርሕ። | (same) | New | needs Meseret |
| `settings.languageHelper` | All words are shown in this language. | ሁሉም ጽሑፍ በዚህ ቋንቋ ይታያል። | (same) | ኩሉ ጽሑፍ በዚ ቋንቋ ይርአ። | (same) | New | needs Meseret |
| `settings.calendarExample` | Today: {{date}} | ዛሬ፦ {{date}} | (same) | ሎሚ፦ {{date}} | (same) | New | needs Meseret |
| `settings.logoutTitle` | Do you want to log out? | መውጣት ይፈልጋሉ? | (same) | ክትወጹ ትደልዩ ዲኹም? | (same) | New | needs Meseret |
| `settings.logoutPhone` | The phone number you log in with | እንደገና የሚገቡበት ስልክ ቁጥር | (same) | ደጊምኩም እትኣትዉሉ ቁጽሪ ስልኪ | (same) | New | needs Meseret |
| `settings.logoutMessage` | Everything you saved is kept. To come back you need this phone number and your password. | የመዘገቡት ሁሉ ተቀምጦ ይቆያል። እንደገና ለመግባት ይህ ስልክ ቁጥር እና የይለፍ ቃልዎ ያስፈልጋሉ። | (same) | ዝመዝገብኩምዎ ኩሉ ተቐሚጡ ይጸንሕ። ደጊምኩም ንምእታው እዚ ቁጽሪ ስልክን መሕለፊ ቃልኩምን የድልዩ። | (same) | New | needs Meseret |
| `settings.logoutDrafts` | What you typed but did not save will be lost. | ጽፈው ያልመዘገቡት ግን ይጠፋል። | (same) | ጽሒፍኩም ዘይመዝገብኩምዎ ግን ክጠፍእ እዩ። | (same) | New | needs Meseret |
| `settings.logoutOffline` | There is no internet now. If you log out, you cannot log in until it is back. | አሁን ኢንተርኔት የለም፤ ከወጡ ኢንተርኔት እስኪመለስ መግባት አይችሉም። | (same) | ሕጂ ኢንተርኔት የለን፤ እንተወጺእኩም ኢንተርኔት ክሳብ ዝምለስ ክትኣትዉ ኣይትኽእሉን። | (same) | New | needs Meseret |
| `settings.logoutStay` | Stay here | እዚሁ ይቆዩ | (same) | ኣብዚ ጽንሑ | (same) | New | needs Meseret |

### notFound

| Key | English | Current Amharic | Proposed Amharic | Current Tigrigna | Proposed Tigrigna | Reason | Status |
|---|---|---|---|---|---|---|---|
| `notFound.documentTitle` | Page not found | ገጹ የለም (was ገጹ አልተገኘም - ሒሳብ መዝገብ) | (same) | እቲ ገጽ የለን (was ገጽ ኣይተረኽበን - ሒሳብ መዝገብ) | (same) | Changed | needs Meseret |
| `notFound.heading` | This page does not exist | ይህ ገጽ የለም (was ገጹ አልተገኘም) | (same) | እዚ ገጽ የለን (was ገጽ ኣይተረኽበን) | (same) | Changed | needs Meseret |
| `notFound.message` | The link you opened is wrong or old. | የከፈቱት ሊንክ ተሳስቷል ወይም አርጅቷል። (was የፈለጉትን ገጽ ማግኘት አልቻልንም።) | (same) | ዝኸፈትኩምዎ ሊንክ ጌጋ ወይ ኣረጊት እዩ። (was እቲ ዝደለይዎ ገጽ ክንረኽቦ ኣይከኣልናን።) | (same) | Changed | needs Meseret |
| `notFound.goHome` | Go to Home | ወደ ቤት ገጽ ይሂዱ (was ወደ መነሻ ገጽ) | (same) | ናብ ገዛ ገጽ ኪዱ (was ናብ መበገሲ ገጽ) | (same) | Changed | needs Meseret |
| `notFound.goLogin` | Go to login | ወደ መግቢያ ገጽ ይሂዱ (was ወደ መግቢያ ገጽ) | (same) | ናብ መእተዊ ገጽ ኪዱ (was ናብ መእተዊ ገጽ) | (same) | Changed | needs Meseret |
| `notFound.recordsSafe` | Everything you saved is still there. | የመዘገቡት ሁሉ እንዳለ ነው። | (same) | ዝመዝገብኩምዎ ኩሉ ከምዘለዎ ኣሎ። | (same) | New | needs Meseret |

### errorBoundary

| Key | English | Current Amharic | Proposed Amharic | Current Tigrigna | Proposed Tigrigna | Reason | Status |
|---|---|---|---|---|---|---|---|
| `errorBoundary.message` | What you saved is not lost. Please try again. | የመዘገቡት አልጠፋም። እንደገና ይሞክሩ። (was እባክዎ ገጹን እንደገና ያድሱ።) | (same) | ዝመዝገብኩምዎ ኣይጠፍአን። ደጊምኩም ፈትኑ። (was በጃኹም ገጽ እንደገና ኣሐድስዎ።) | (same) | Changed | needs Meseret |

### home

| Key | English | Current Amharic | Proposed Amharic | Current Tigrigna | Proposed Tigrigna | Reason | Status |
|---|---|---|---|---|---|---|---|
| `home.todayIncomeNotEntered` | Today's income is not entered yet. | የዛሬ ገቢ ገና አልተመዘገበም። (was የዛሬ ገቢ እስካሁን አልተመዘገበም።) | (same) | ናይ ሎሚ ኣታዊ ገና ኣይተመዝገበን። | (same) | Changed | needs Meseret |
| `home.addTodayIncome` | Add today's income | የዛሬን ገቢ መዝግብ (was + የዛሬውን ገቢ መዝግብ) | (same) | ናይ ሎሚ ኣታዊ መዝግብ (was + ናይ ሎሚ ኣታዊ መዝግብ) | (same) | Changed | needs Meseret |
| `home.edit` | Edit | አስተካክል | (same) | ኣስተኻኽል (was ኣመዓራሪ) | (same) | Changed | needs Meseret |
| `home.shopExpenses` | Shop expenses | የሱቅ ወጪ (was የሱቅ ወጪዎች) | (same) | ናይ ድኳን ወጻኢ (was ናይ ዱካን ወጻኢታት) | (same) | Changed | needs Meseret |
| `home.todayDate` | Today, {{weekday}}, {{date}} | ዛሬ {{weekday}}፣ {{date}} | (same) | ሎሚ {{weekday}}፣ {{date}} | (same) | New | needs Meseret |
| `home.addExpense` | Add an expense | ወጪ መዝግብ | (same) | ወጻኢ መዝግብ | (same) | New | needs Meseret |
| `home.openDebts` | See who owes you | ማን ምን ያህል እንዳለበት አሳይ | (same) | መን ክንደይ ከም ዘለዎ ኣርኢ | (same) | New | needs Meseret |
| `home.nobodyOwes` | No customer owes you now. | አሁን ዕዳ ያለበት ደንበኛ የለም። | (same) | ሕጂ ዕዳ ዘለዎ ዓሚል የለን። | (same) | New | needs Meseret |
| `home.thisWeek` | This week | በዚህ ሳምንት | (same) | ኣብዚ ሰሙን | (same) | New | needs Meseret |
| `home.weekSince` | From {{date}} until today | ከ{{date}} እስከ ዛሬ | (same) | ካብ {{date}} ክሳብ ሎሚ | (same) | New | needs Meseret |
| `home.weekStartsToday` | A new week starts today. | አዲሱ ሳምንት ዛሬ ጀምሯል። | (same) | ሓድሽ ሰሙን ሎሚ ጀሚሩ። | (same) | New | needs Meseret |
| `home.weekEmpty` | No income or expense recorded this week yet. | በዚህ ሳምንት ገቢ ወይም ወጪ ገና አልተመዘገበም። | (same) | ኣብዚ ሰሙን ኣታዊ ወይ ወጻኢ ገና ኣይተመዝገበን። | (same) | New | needs Meseret |
| `home.weekEmptyHint` | When you record one, the week's total shows here. | ሲመዘግቡ የሳምንቱ ድምር እዚህ ይታያል። | (same) | ክትምዝግቡ ከለኹም ድምር ናይቲ ሰሙን ኣብዚ ይርአ። | (same) | New | needs Meseret |
| `home.income` | Income | ገቢ | (same) | ኣታዊ | (same) | New | needs Meseret |
| `home.familyExpenses` | Personal and family spending | የግል እና የቤተሰብ ወጪ | (same) | ናይ ውልቅን ስድራን ወጻኢ | (same) | New | needs Meseret |
| `home.openReport` | See the full report | ሙሉ ሪፖርት አሳይ | (same) | ምሉእ ጸብጻብ ኣርኢ | (same) | New | needs Meseret |
| `home.waitingOnline` | This will appear by itself when you are back online. | ኢንተርኔት ሲመለስ ይህ በራሱ ይታያል። | (same) | ኢንተርኔት ምስ ተመለሰ እዚ ባዕሉ ክርአ እዩ። | (same) | New | needs Meseret |
| `home.debtsAndWeek` | Customer debts and this week | የደንበኞች ዕዳ እና የሳምንቱ ሒሳብ | (same) | ዕዳ ዓማዊልን ሒሳብ ሰሙንን | (same) | New | needs Meseret |

### entries

| Key | English | Current Amharic | Proposed Amharic | Current Tigrigna | Proposed Tigrigna | Reason | Status |
|---|---|---|---|---|---|---|---|
| `entries.notePlaceholder` | e.g. market day | ለምሳሌ፡ የገበያ ቀን (was ማስታወሻ ያክሉ (አማራጭ)) | (same) | ንኣብነት፡ መዓልቲ ዕዳጋ (was መተሓሳሰቢ ወስኽ (ኣማራጺ)) | (same) | Changed | needs Meseret |
| `entries.updateEntry` | Update Entry | ለውጡን መዝግብ (was አዘምን) | (same) | ለውጢ መዝግብ (was ኣዘምን) | (same) | Changed | needs Meseret |
| `entries.applyRange` | Show | አሳይ (was ተግብር) | (same) | ኣርኢ (was ኣግብር) | (same) | Changed | needs Meseret |
| `entries.editEntry` | Edit entry | መዝገብ አስተካክል | (same) | መዝገብ ኣስተኻኽል (was መዝገብ ኣመዓራሪ) | (same) | Changed | needs Meseret |
| `entries.deleteConfirmMessage` | This entry will disappear from your list. You can record it again later. | ይህ መዝገብ ከዝርዝሩ ይጠፋል። በኋላ እንደገና መመዝገብ ይችላሉ። (was ይህንን መዝገብ መሰረዝ እርግጠኛ ነዎት? በኋላ እንደገና ማስገባት ይችላሉ።) | (same) | እዚ መዝገብ ካብቲ ዝርዝር ክጠፍእ እዩ። ጸኒሕኩም ደጊምኩም ክትምዝግቡዎ ትኽእሉ ኢኹም። (was ነዚ መዝገብ ክትሰርዞ ርግጸኛ ዲኻ? ጸኒሕካ እንደገና ከተእትዎ ትኽእል ኢኻ።) | (same) | Changed | needs Meseret |
| `entries.noEntries` | Nothing recorded in this period yet. | በዚህ ጊዜ የተመዘገበ ነገር የለም። (was እስካሁን ምንም መዛግብት የሉም። የመጀመሪያዎን ከላይ ያክሉ።) | (same) | ኣብዚ እዋን ዝተመዝገበ ነገር የለን። (was ገና ዝኾነ መዛግብቲ የለን። ናይ መጀመርታኻ ኣብ ላዕሊ ወስኽ።) | (same) | Changed | needs Meseret |
| `entries.duplicateRecorded` | Recorded for {{date}} | የ{{date}} ተመዝግቧል (was ለ{{date}} አስቀድሞ ተመዝግቧል፡ {{currency}} {{amount}}።) | (same) | ናይ {{date}} ተመዝጊቡ ኣሎ (was ንዕለት {{date}} ድሮ ተመዝጊቡ ኣሎ፡ {{currency}} {{amount}}።) | (same) | Changed | needs Meseret |
| `entries.errorCategoryRequired` | Choose what it was for | ለምን እንደወጣ ይምረጡ (was እባክዎ ምድብ ይምረጡ) | (same) | ንምንታይ ከም ዝወጸ ምረጹ (was በጃኹም ምድብ ምረጹ) | (same) | Changed | needs Meseret |
| `entries.typeLabel` | What to record | የሚመዘገበው ዓይነት | (same) | ዓይነት ዝምዝገብ | (same) | New | needs Meseret |
| `entries.incomeAmountHelperOther` | Total cash you received that day: sales and customer payments together. | በዚህ ቀን የተቀበሉት ጠቅላላ ጥሬ ገንዘብ፡ ሽያጭ እና የደንበኞች ክፍያዎች አንድ ላይ። | (same) | ኣብዚ መዓልቲ ዝተቐበልካዮ ጠቕላላ ጥረ ገንዘብ፡ መሸጣን ናይ ዓማዊል ክፍሊትን ሓቢሩ። | (same) | New | needs Meseret |
| `entries.duplicateHint` | Change it only if it is wrong. | ስህተት ካለ ብቻ ያስተካክሉት። | (same) | ጌጋ እንተሃልዩ ጥራይ ኣስተኻኽልዎ። | (same) | New | needs Meseret |
| `entries.recentDays` | Last 14 days | ያለፉት 14 ቀናት | (same) | ዝሓለፉ 14 መዓልታት | (same) | New | needs Meseret |
| `entries.fixedFieldsHint` | If the date or category is wrong, delete this and record it again. | ቀኑ ወይም ምድቡ ከተሳሳተ፣ ይህን ሰርዘው እንደገና ይመዝግቡ። | (same) | ዕለቱ ወይ ምድቡ ጌጋ እንተኾይኑ፣ ነዚ ሰሪዝኩም ደጊምኩም መዝግቡ። | (same) | New | needs Meseret |
| `entries.fixedDateHint` | If the date is wrong, delete this and record it again. | ቀኑ ከተሳሳተ፣ ይህን ሰርዘው እንደገና ይመዝግቡ። | (same) | ዕለቱ ጌጋ እንተኾይኑ፣ ነዚ ሰሪዝኩም ደጊምኩም መዝግቡ። | (same) | New | needs Meseret |
| `entries.errorRangeOrder` | The first day cannot be after the last day. | የመጀመሪያው ቀን ከመጨረሻው ቀን በኋላ መሆን አይችልም። | (same) | እቲ ናይ መጀመርታ ዕለት ድሕሪ ናይ መወዳእታ ዕለት ክኸውን ኣይኽእልን። | (same) | New | needs Meseret |
| `entries.whatFor` | What was it for? | ለምን ወጣ? | (same) | ንምንታይ ወጺኡ? | (same) | New | needs Meseret |
| `entries.addHint` | If you add ETB {{amount}} to what is recorded, the total becomes ETB {{total}}. | በተመዘገበው ላይ ብር {{amount}} ከጨመሩ ጠቅላላ ብር {{total}} ይሆናል። | (same) | ኣብቲ ዝተመዝገበ ብር {{amount}} እንተወሲኽኩም ጠቕላላ ብር {{total}} ይኸውን። | (same) | New | needs Meseret |
| `entries.addIt` | Add it | ጨምር | (same) | ወስኽ | (same) | New | needs Meseret |
| `entries.changeRecorded` | Edit what is recorded | የተመዘገበውን አስተካክል | (same) | ነቲ ዝተመዝገበ ኣስተኻኽል | (same) | New | needs Meseret |

### debts

| Key | English | Current Amharic | Proposed Amharic | Current Tigrigna | Proposed Tigrigna | Reason | Status |
|---|---|---|---|---|---|---|---|
| `debts.searchPlaceholder` | Name or phone | ስም ወይም ስልክ (was ደንበኛ በስም ይፈልጉ) | (same) | ስም ወይ ተሌፎን (was ዓሚል ብስም ድለ) | (same) | Changed | needs Meseret |
| `debts.noCustomers` | No debts recorded yet | እስካሁን የተመዘገበ ዕዳ የለም (was እስካሁን ምንም ደንበኞች የሉም። ለመጨመር + ን ይጫኑ።) | (same) | ክሳብ ሕጂ ዝተመዝገበ ዕዳ የለን (was ገና ዝኾነ ዓማዊል የለን። ንምውሳኽ + ጠውቕ።) | (same) | Changed | needs Meseret |
| `debts.addCustomerNamed` | Record a debt for “{{text}}” | ለ “{{text}}” ዕዳ መዝግብ (was “{{text}}” ጨምር) | (same) | ን “{{text}}” ዕዳ መዝግብ (was “{{text}}” ወስኽ) | (same) | Changed | needs Meseret |
| `debts.namePlaceholder` | e.g. Abebe Kebede | ለምሳሌ አበበ ከበደ (was የደንበኛ ስም ያስገቡ) | (same) | ንኣብነት ኣበበ ከበደ (was ስም ዓሚል የእቱ) | (same) | Changed | needs Meseret |
| `debts.notePlaceholder` | e.g. phone number or area | ለምሳሌ ስልክ ቁጥር ወይም ሰፈር (was ለምሳሌ ስልክ ወይም ቦታ (አማራጭ)) | (same) | ንኣብነት ቁጽሪ ተሌፎን ወይ ሰፈር (was ንኣብነት ተሌፎን ወይ ቦታ (ኣማራጺ)) | (same) | Changed | needs Meseret |
| `debts.ledgerTitle` | Customer account | የደንበኛ ሒሳብ (was የሂሳብ መዝገብ) | (same) | ሒሳብ ዓሚል (was መዝገብ ሒሳብ) | (same) | Changed | needs Meseret |
| `debts.addBorrow` | Record new debt | አዲስ ዕዳ መዝግብ (was ብድር መዝግብ) | (same) | ሓድሽ ዕዳ መዝግብ (was ልቓሕ መዝግብ) | (same) | Changed | needs Meseret |
| `debts.history` | History | የሒሳብ ታሪክ (was የሂሳብ ታሪክ) | (same) | ታሪኽ ሒሳብ | (same) | Changed | needs Meseret |
| `debts.borrowed` | Debt | ዕዳ (was የተበደረው) | (same) | ዕዳ (was ዝተለቅሖ) | (same) | Changed | needs Meseret |
| `debts.paid` | Payment | ክፍያ (was የተከፈለው) | (same) | ክፍሊት (was ዝኸፈሎ) | (same) | Changed | needs Meseret |
| `debts.noActivity` | Nothing recorded for this customer yet | ለዚህ ደንበኛ የተመዘገበ ነገር የለም (was ለዚህ ደንበኛ እስካሁን ምንም አይነት እንቅስቃሴ የለም።) | (same) | ነዚ ዓሚል ዝተመዝገበ ነገር የለን (was ንዚ ዓሚል እዚ ክሳብ ሕጂ ዝኾነ ምንቅስቓስ የለን።) | (same) | Changed | needs Meseret |
| `debts.customerNotFoundDesc` | This customer may have been deleted. Choose another from the list. | ይህ ደንበኛ ተሰርዞ ሊሆን ይችላል። ከዝርዝሩ ሌላ ይምረጡ። (was ይህ ደንበኛ ተሰርዞ ሊሆን ይችላል ወይም ሊንኩ የተሳሳተ ነው።) | (same) | እዚ ዓሚል ተሰሪዙ ክኸውን ይኽእል። ካብቲ ዝርዝር ካልእ ምረጹ። (was እዚ ዓሚል ተሰሪዙ ክኸውን ይኽእል ወይ እቲ መላገቢ ጌጋ እዩ።) | (same) | Changed | needs Meseret |
| `debts.backToDebts` | Go to the debts list | ወደ ዕዳዎች ዝርዝር ሂድ (was ወደ እዳዎች ዝርዝር ተመለስ) | (same) | ናብ ዝርዝር ዕዳታት ኪድ (was ናብ ዝርዝር ዕዳታት ተመለስ) | (same) | Changed | needs Meseret |
| `debts.editCustomer` | Edit customer | ደንበኛ አስተካክል | (same) | ዓሚል ኣስተኻኽል (was ዓሚል ኣመዓራሪ) | (same) | Changed | needs Meseret |
| `debts.deleteCustomer` | Delete this customer | ይህን ደንበኛ ሰርዝ (was ደንበኛ ሰርዝ) | (same) | ነዚ ዓሚል ሰርዝ (was ዓሚል ሰርዝ) | (same) | Changed | needs Meseret |
| `debts.deleteCustomerTitle` | Delete this customer? | ይህ ደንበኛ ይሰረዝ? (was ደንበኛው ይሰረዝ?) | (same) | እዚ ዓሚል ይሰረዝ? (was ዓሚል ይሰረዝ?) | (same) | Changed | needs Meseret |
| `debts.deleteCustomerMessage` | The name and the history will disappear from your list. | ስሙ እና የዕዳ ታሪኩ ከዝርዝሩ ይጠፋሉ። (was ይህንን ደንበኛ መሰረዝ እርግጠኛ ነዎት? የሂሳብ ታሪኩ ተጠብቆ ይቆያል።) | (same) | ስሙን ታሪኽ ዕዳኡን ካብቲ ዝርዝር ክጠፍኡ እዮም። (was ነዚ ዓሚል ክትሰርዞ ርግጸኛ ዲኻ? ታሪኽ ሒሳቡ ተዓቂቡ ክጸንሕ እዩ።) | (same) | Changed | needs Meseret |
| `debts.saveBorrow` | Save debt | ዕዳውን መዝግብ (was ብድር መዝግብ) | (same) | ነቲ ዕዳ መዝግብ (was ልቓሕ መዝግብ) | (same) | Changed | needs Meseret |
| `debts.paymentAmountHelper` | This is not added to income by itself. Count it when you record today's income. | ይህ ገንዘብ በገቢ ላይ በራሱ አይጨመርም። የዛሬ ገቢ ሲመዘግቡ አብረው ይቁጠሩት። (was ይህን ጥሬ ገንዘብ በዛሬው የገቢ ድምር ውስጥ ማካተትዎን ያስታውሱ።) | (same) | እዚ ገንዘብ ናብ ኣታዊ ብባዕሉ ኣይውሰኽን። ናይ ሎሚ ኣታዊ ክትምዝግቡ ከለኹም ሓቢርኩም ቁጸሩዎ። (was ነዚ ጥረ ገንዘብ ኣብ ናይ ሎሚ ጠቕላላ ኣታዊ ምእታውካ ኣይትረስዕ።) | (same) | Changed | needs Meseret |
| `debts.paymentMaxError` | Cannot be more than what is owed (ETB {{balance}}) | ክፍያው ከዕዳው (ብር {{balance}}) መብለጥ አይችልም (was ከተፈለገው መጠን (ብር {{balance}}) በላይ መሆን አይችልም) | (same) | እቲ ክፍሊት ካብቲ ዕዳ (ብር {{balance}}) ክበልጽ ኣይክእልን (was ካብቲ ዝድለ መጠን (ብር {{balance}}) ንላዕሊ ክኸውን ኣይኽእልን) | (same) | Changed | needs Meseret |
| `debts.savePayment` | Save payment | ክፍያውን መዝግብ (was ክፍያ መዝግብ) | (same) | ነቲ ክፍሊት መዝግብ (was ክፍሊት መዝግብ) | (same) | Changed | needs Meseret |
| `debts.itemsRequired` | Write what they took | ምን እንደወሰዱ ይጻፉ (was የተወሰዱትን እቃዎች እባክዎ ይግለጹ) | (same) | እንታይ ከም ዝወሰዱ ጽሓፉ (was ዝተወሰዱ ኣቑሑት በጃኹም ግለጹ) | (same) | Changed | needs Meseret |
| `debts.selectCustomer` | Choose a customer from the list | ከዝርዝሩ ደንበኛ ይምረጡ (was የሂሳብ መዝገቡን ለማየት ደንበኛ ይምረጡ።) | (same) | ካብቲ ዝርዝር ዓሚል ምረጹ (was ሒሳብ መዝገቡ ንምርኣይ ዓሚል ምረጹ።) | (same) | Changed | needs Meseret |
| `debts.addDebtHere` | Add debt | ዕዳ ጨምር | (same) | ዕዳ ወስኽ | (same) | New | needs Meseret |
| `debts.searchLabel` | Find a customer | ደንበኛ ፈልግ | (same) | ዓሚል ድለ | (same) | New | needs Meseret |
| `debts.customers` | Customers | ደንበኞች | (same) | ዓማዊል | (same) | New | needs Meseret |
| `debts.orderHint` | Largest debt first | ብዙ ዕዳ ያለበት ከላይ ነው | (same) | ብዙሕ ዕዳ ዘለዎ ኣብ ላዕሊ እዩ | (same) | New | needs Meseret |
| `debts.noCustomersHint` | When someone takes something and pays later, record it here. You will see who owes how much. | አንድ ሰው በዱቤ ሲወስድ እዚህ ይመዝግቡት። ማን ምን ያህል ዕዳ እንዳለበት ያያሉ። | (same) | ሓደ ሰብ ብዱቤ ክወስድ ከሎ ኣብዚ መዝግቡዎ። መን ክንደይ ዕዳ ከም ዘለዎ ክትርእዩ ኢኹም። | (same) | New | needs Meseret |
| `debts.matchHint` | If it is one of these, choose it | ከእነዚህ አንዱ ከሆነ ይምረጡት | (same) | ካብዚኦም ሓደ እንተኾይኑ ምረጹዎ | (same) | New | needs Meseret |
| `debts.choose` | Choose | ምረጥ | (same) | ምረጽ | (same) | New | needs Meseret |
| `debts.changeCustomer` | Change | ቀይር | (same) | ቀይር | (same) | New | needs Meseret |
| `debts.willAddNew` | “{{name}}” will be added as a new customer. | “{{name}}” አዲስ ደንበኛ ሆኖ ይመዘገባል። | (same) | “{{name}}” ከም ሓድሽ ዓሚል ክምዝገብ እዩ። | (same) | New | needs Meseret |
| `debts.otherPerson` | Someone else, a new customer | ሌላ ሰው ነው፣ አዲስ ደንበኛ | (same) | ካልእ ሰብ እዩ፣ ሓድሽ ዓሚል | (same) | New | needs Meseret |
| `debts.sameNameError` | This name is already in your list. Choose below. | በዚህ ስም ደንበኛ አለ። ከታች ይምረጡ። | (same) | ብዚ ስም ዓሚል ኣሎ። ካብ ታሕቲ ምረጹ። | (same) | New | needs Meseret |
| `debts.contactLabel` | Phone or note | ስልክ ወይም ማስታወሻ | (same) | ተሌፎን ወይ መተሓሳሰቢ | (same) | New | needs Meseret |
| `debts.owesNow` | Owes you now | አሁን ያልተከፈለ ዕዳ | (same) | ሕጂ ዘይተኸፍለ ዕዳ | (same) | New | needs Meseret |
| `debts.noDebt` | No debt | ዕዳ የለም | (same) | ዕዳ የለን | (same) | New | needs Meseret |
| `debts.howMuchPaid` | How much did they pay? | ምን ያህል ከፈሉ? | (same) | ክንደይ ከፊሎም? | (same) | New | needs Meseret |
| `debts.leftAfter` | Left after this payment | ከዚህ ክፍያ በኋላ የሚቀረው | (same) | ድሕሪ እዚ ክፍሊት ዝተርፍ | (same) | New | needs Meseret |
| `debts.editDebt` | Edit debt | ዕዳ አስተካክል | (same) | ዕዳ ኣስተኻኽል | (same) | New | needs Meseret |
| `debts.editPayment` | Edit payment | ክፍያ አስተካክል | (same) | ክፍሊት ኣስተኻኽል | (same) | New | needs Meseret |
| `debts.deleteDebt` | Delete this debt | ይህን ዕዳ ሰርዝ | (same) | ነዚ ዕዳ ሰርዝ | (same) | New | needs Meseret |
| `debts.deletePayment` | Delete this payment | ይህን ክፍያ ሰርዝ | (same) | ነዚ ክፍሊት ሰርዝ | (same) | New | needs Meseret |
| `debts.deleteDebtTitle` | Delete this debt? | ይህ ዕዳ ይሰረዝ? | (same) | እዚ ዕዳ ይሰረዝ? | (same) | New | needs Meseret |
| `debts.deletePaymentTitle` | Delete this payment? | ይህ ክፍያ ይሰረዝ? | (same) | እዚ ክፍሊት ይሰረዝ? | (same) | New | needs Meseret |
| `debts.deleteDebtMessage` | It will disappear from the list and the customer will owe less. | ከዝርዝሩ ይጠፋል፣ የደንበኛው ዕዳም ይቀንሳል። | (same) | ካብቲ ዝርዝር ክጠፍእ እዩ፣ ዕዳ ናይቲ ዓሚል ድማ ክንኪ እዩ። | (same) | New | needs Meseret |
| `debts.deletePaymentMessage` | It will disappear from the list and the customer will owe more. | ከዝርዝሩ ይጠፋል፣ የደንበኛው ዕዳም ይጨምራል። | (same) | ካብቲ ዝርዝር ክጠፍእ እዩ፣ ዕዳ ናይቲ ዓሚል ድማ ክውስኽ እዩ። | (same) | New | needs Meseret |
| `debts.overpaidWarning` | More than this was already paid. Correct the payment first. | ከዚህ የበለጠ ገንዘብ ተከፍሏል። መጀመሪያ ክፍያውን ያስተካክሉ። | (same) | ካብዚ ዝበልጽ ገንዘብ ተኸፊሉ ኣሎ። መጀመርታ ነቲ ክፍሊት ኣስተኻኽሉ። | (same) | New | needs Meseret |
| `debts.deleteBlocked` | The customer already paid part of this debt. To delete it, first correct or delete the payment. | ደንበኛው ከዚህ ዕዳ ላይ ከፍሏል። ለመሰረዝ መጀመሪያ ክፍያውን ያስተካክሉ ወይም ይሰርዙ። | (same) | እቲ ዓሚል ካብዚ ዕዳ ከፊሉ እዩ። ንምስራዝ መጀመርታ ነቲ ክፍሊት ኣስተኻኽሉ ወይ ሰርዙ። | (same) | New | needs Meseret |
| `debts.deleteFailed` | Not deleted. | አልተሰረዘም። | (same) | ኣይተሰረዘን። | (same) | New | needs Meseret |
| `debts.noteUnread` | The earlier note could not be loaded. A new note will replace it. | የቀድሞው ማስታወሻ አልተገኘም። አዲስ ከጻፉ የቀድሞውን ይተካል። | (same) | እቲ ናይ ቀደም መተሓሳሰቢ ኣይተረኽበን። ሓድሽ እንተጽሒፍኩም ንናይ ቀደም ክትክኦ እዩ። | (same) | New | needs Meseret |
| `debts.deleteCustomerOwesMessage` | This debt is not paid yet. If you delete it, the name, the history and this money will disappear from your list. | ይህ ዕዳ ገና አልተከፈለም። ከሰረዙት ስሙ፣ ታሪኩ እና ይህ ገንዘብ ከዝርዝሩ ይጠፋሉ። | (same) | እዚ ዕዳ ገና ኣይተኸፍለን። እንተሰሪዝኩምዎ ስሙ፣ ታሪኹን እዚ ገንዘብን ካብቲ ዝርዝር ክጠፍኡ እዮም። | (same) | New | needs Meseret |
| `debts.selectCustomerHint` | What they took, what they paid and what is left will show here. | የወሰዱት፣ የከፈሉት እና የቀረው ዕዳ እዚህ ይታያል። | (same) | ዝወሰዱዎ፣ ዝኸፈሉዎን ዝተረፈ ዕዳን ኣብዚ ክርአ እዩ። | (same) | New | needs Meseret |
| `debts.deleteOffline` | No internet. This cannot be deleted now. | ኢንተርኔት የለም። አሁን መሰረዝ አይቻልም። | (same) | ኢንተርኔት የለን። ሕጂ ምስራዝ ኣይከኣልን። | (same) | New | needs Meseret |

### reports

| Key | English | Current Amharic | Proposed Amharic | Current Tigrigna | Proposed Tigrigna | Reason | Status |
|---|---|---|---|---|---|---|---|
| `reports.businessExpenses` | Shop expenses | የሱቅ ወጪ (was የሱቅ ወጪዎች) | (same) | ናይ ድኳን ወጻኢ (was ወጻኢታት ድኳን) | (same) | Changed | needs Meseret |
| `reports.personalDraws` | Personal and family spending | የግል እና የቤተሰብ ወጪ (was የግል/የቤተሰብ ወጪዎች) | (same) | ናይ ውልቅን ስድራን ወጻኢ (was ናይ ውልቂ/ስድራ ወጻኢታት) | (same) | Changed | needs Meseret |
| `reports.expenseBreakdown` | What the money was spent on | ገንዘቡ በምን ላይ ወጣ? (was የወጪ ዝርዝር) | (same) | እቲ ገንዘብ ኣብ ምንታይ ወጺኡ? (was ዝርዝር ወጻኢታት) | (same) | Changed | needs Meseret |
| `reports.groupPersonal` | Personal and family | የግል እና የቤተሰብ (was የግል) | (same) | ናይ ውልቅን ስድራን (was ናይ ውልቂ) | (same) | Changed | needs Meseret |
| `reports.noExpenseBreakdown` | No expenses recorded in this period. | በዚህ ጊዜ የተመዘገበ ወጪ የለም። (was በዚህ ጊዜ የተመዘገበ ወጪ የለም) | (same) | ኣብዚ እዋን ዝተመዝገበ ወጻኢ የለን። (was ኣብዚ እዋን ዝተመዝገበ ወጻኢ የለን) | (same) | Changed | needs Meseret |
| `reports.newlyBorrowed` | Borrowed in this period | በዚህ ጊዜ የተበደሩት (was አዲስ የተበደረ) | (same) | ኣብዚ እዋን ዝተለቅሕዎ (was ሓድሽ ዝተለቅሐ) | (same) | Changed | needs Meseret |
| `reports.repaid` | Repaid in this period | በዚህ ጊዜ የከፈሉት (was የተመለሰ) | (same) | ኣብዚ እዋን ዝኸፈልዎ (was ዝተኸፍለ) | (same) | Changed | needs Meseret |
| `reports.noData` | Nothing recorded in this period yet. | በዚህ ጊዜ የተመዘገበ ነገር የለም። (was በዚህ ጊዜ ምንም መረጃ የለም) | (same) | ኣብዚ እዋን ዝተመዝገበ ነገር የለን። (was ኣብዚ እዋን ዝተረኽበ ዳታ የለን) | (same) | Changed | needs Meseret |
| `reports.noDataDescription` | Record income or an expense, or choose another period above. | ገቢ ወይም ወጪ ይመዝግቡ፣ ወይም ከላይ ሌላ ጊዜ ይምረጡ። (was በዚህ የቀን ክልል የተመዘገቡ ግብይቶች እዚህ ይታያሉ።) | (same) | ኣታዊ ወይ ወጻኢ መዝግቡ፣ ወይ ኣብ ላዕሊ ካልእ ግዜ ምረጹ። (was ኣብዚ ናይ ዕለት ደረት ዝተመዝገቡ ምንቅስቓሳት ኣብዚ ክረኣዩ እዮም።) | (same) | Changed | needs Meseret |
| `reports.rangeLine` | {{from}} to {{to}} | ከ{{from}} እስከ {{to}} | (same) | ካብ {{from}} ክሳብ {{to}} | (same) | New | needs Meseret |
| `reports.changeDates` | Change dates | ቀኖቹን ቀይር | (same) | ዕለታት ቀይር | (same) | New | needs Meseret |
| `reports.exportTooLong` | To download, choose a period of one year or less. | ለማውረድ ከአንድ ዓመት ያልበለጠ ጊዜ ይምረጡ። | (same) | ንምውራድ ካብ ሓደ ዓመት ዘይበልጽ ግዜ ምረጹ። | (same) | New | needs Meseret |
| `reports.moneyInOut` | Income and spending | ገቢ እና ወጪ | (same) | ኣታዊን ወጻኢን | (same) | New | needs Meseret |
| `reports.extraMoney` | Funding | ተጨማሪ ገንዘብ | (same) | ተወሳኺ ገንዘብ | (same) | New | needs Meseret |
| `reports.extraMoneyHint` | Not shop income: from a salary, or money you borrowed. | ከሱቁ ገቢ ያልሆነ፡ ከደመወዝ የገባ ወይም የተበደሩት። | (same) | ካብ ኣታዊ ድኳን ዘይኮነ፡ ካብ ደሞዝ ዝኣተወ ወይ ዝተለቃሕኩምዎ። | (same) | New | needs Meseret |
| `reports.customerDebts` | Customer debts | የደንበኞች ዕዳ | (same) | ዕዳ ዓማዊል | (same) | New | needs Meseret |
| `reports.owedNowHint` | The total as of today, whichever period you choose. | የዛሬ ጠቅላላ ዕዳ። ሌላ ጊዜ ቢመርጡም አይለወጥም። | (same) | ናይ ሎሚ ጠቕላላ ዕዳ። ካልእ ግዜ እንተመረጽኩም እውን ኣይቅየርን። | (same) | New | needs Meseret |
| `reports.goRecord` | Go to Entries | ወደ መዝገብ ሂድ | (same) | ናብ መዝገብ ኪድ | (same) | New | needs Meseret |

### export

| Key | English | Current Amharic | Proposed Amharic | Current Tigrigna | Proposed Tigrigna | Reason | Status |
|---|---|---|---|---|---|---|---|
| `export.format` | File type | የሰነዱ ዓይነት (was ቅርጸት) | (same) | ዓይነት ሰነድ (was ቅርጺ) | (same) | Changed | needs Meseret |
| `export.language` | Document language | የሰነዱ ቋንቋ (was ቋንቋ) | (same) | ቋንቋ ሰነድ (was ቋንቋ) | (same) | Changed | needs Meseret |
| `export.pdfFormat` | Best for reading, printing and sending | ለማየት፣ ለማተም እና ለመላክ የሚመች (was PDF (ለማተም እና ለማጋራት የተመረጠ)) | (same) | ንምርኣይ፣ ንምሕታምን ንምልኣኽን ዝጥዕም (was PDF (ንሕትመት ንምክፋልን ዝምረጽ)) | (same) | Changed | needs Meseret |
| `export.docxFormat` | If you want to change the document later | ሰነዱን በኋላ መቀየር ከፈለጉ (was Word (.docx - የሚስተካከል)) | (same) | ነቲ ሰነድ ጸኒሕኩም ክትቅይርዎ እንተደሊኹም (was Word (.docx - ዝዕረ)) | (same) | Changed | needs Meseret |
| `export.csvFormat` | To open in Excel | በኤክሴል (Excel) ለመክፈት (was CSV (ኤክሴል)) | (same) | ብኤክሴል (Excel) ንምኽፋት (was CSV (ኤክሴል)) | (same) | Changed | needs Meseret |
| `export.successToast` | File downloaded. Find it in "Downloads". | ፋይሉ ወርዷል። በስልክዎ «Downloads» ውስጥ ያገኙታል። (was ሰነዱ በተሳካ ሁኔታ ወርዷል) | (same) | ፋይል ወሪዱ። ኣብ ስልክኹም «Downloads» ትረኽብዎ። (was ሰነድ ብትኽክል ተወሪዱ) | (same) | Changed | needs Meseret |
| `export.statement` | Statement | የሒሳብ መግለጫ | (same) | መግለጺ ሒሳብ | (same) | New | needs Meseret |

### pwa

| Key | English | Current Amharic | Proposed Amharic | Current Tigrigna | Proposed Tigrigna | Reason | Status |
|---|---|---|---|---|---|---|---|
| `pwa.installBannerText` | Install Hisab Mezgeb for quick access | ለቀላል መዳረሻ ሒሳብ መዝገብን ይጫኑ (was ለቀላል መዳረሻ ሂሳብ መዝገብን ይጫኑ) | (same) | ብቕልጡፍ ንምጥቃም ሒሳብ መዝገብ ጽዓኑ | (same) | Changed | needs Meseret |

### save

| Key | English | Current Amharic | Proposed Amharic | Current Tigrigna | Proposed Tigrigna | Reason | Status |
|---|---|---|---|---|---|---|---|
| `save.kinds.borrow` | Debt | ዕዳ (was ብድር) | (same) | ዕዳ (was ልቓሕ) | (same) | Changed | needs Meseret |
| `save.updated` | {{kind}} updated | {{kind}} ተስተካክሏል | (same) | {{kind}} ተኣሪሙ | (same) | New | needs Meseret |
| `save.deleted` | {{kind}} deleted | {{kind}} ተሰርዟል | (same) | {{kind}} ተሰሪዙ | (same) | New | needs Meseret |
| `save.unsure` | We could not check if it was saved | መመዝገቡን ማረጋገጥ አልቻልንም | (same) | ምምዝጋቡ ከነረጋግጽ ኣይከኣልናን | (same) | New | needs Meseret |
| `save.unsureHint` | The internet dropped. Press Save again. It will not be saved twice. | ኢንተርኔቱ ተቋርጧል። እንደገና መዝግብን ይጫኑ፤ ሁለት ጊዜ አይመዘገብም። | (same) | ኢንተርኔት ተቋሪጹ። መዝግብ ደጊምኩም ጠውቑ፤ ክልተ ግዜ ኣይምዝገብን። | (same) | New | needs Meseret |

### categories

| Key | English | Current Amharic | Proposed Amharic | Current Tigrigna | Proposed Tigrigna | Reason | Status |
|---|---|---|---|---|---|---|---|
| `categories.debtPayment` | Paying my own debt | የራሴ ዕዳ ክፍያ (was የዕዳ ክፍያ) | (same) | ናይ ባዕለይ ዕዳ ክፍሊት (was ክፍሊት ዕዳ) | (same) | Changed | needs Meseret |

### date

| Key | English | Current Amharic | Proposed Amharic | Current Tigrigna | Proposed Tigrigna | Reason | Status |
|---|---|---|---|---|---|---|---|
| `date.otherDay` | Other day | ሌላ ቀን | (same) | ካልእ መዓልቲ | (same) | New | needs Meseret |

### seo

| Key | English | Current Amharic | Proposed Amharic | Current Tigrigna | Proposed Tigrigna | Reason | Status |
|---|---|---|---|---|---|---|---|
| `seo.title` | Hisab Mezgeb – sales, spending and debt book for shops | ሒሳብ መዝገብ (Hisab Mezgeb) – የሱቅ ገቢ፣ ወጪና ዕዳ | (same) | ሒሳብ መዝገብ (Hisab Mezgeb) – ናይ ድኳን ኣታዊ፣ ወጻእን ዕዳን | (same) | New | needs Meseret |
| `seo.shareTitle` | Write your shop's sales, spending and debts on your phone | የሱቅዎን ሽያጭ፣ ወጪና ዕዳ በስልክዎ ይመዝግቡ | (same) | ናይ ድኳንኩም መሸጣ፣ ወጻእን ዕዳን ብስልክኹም መዝግቡ | (same) | New | needs Meseret |
| `seo.description` | Write today's sales and spending, and who owes you, on your phone. Made for small shops in Ethiopia. In Amharic, Tigrigna and English. | የዛሬን ሽያጭና ወጪ፣ ማን ስንት ዕዳ እንዳለበትም በስልክዎ ይመዝግቡ። ለትንንሽ ሱቆች የተሰራ፣ በአማርኛ፣ በትግርኛና በእንግሊዝኛ። | (same) | ናይ ሎሚ መሸጣን ወጻእን፣ መን ክንደይ ዕዳ ከም ዘለዎን ብስልክኹም መዝግቡ። ንናእሽቱ ድኳናት ዝተሰርሐ፣ ብትግርኛ፣ ብኣምሓርኛን ብእንግሊዝኛን። | (same) | New | needs Meseret |
| `seo.imageAlt` | Lines from a paper account book, written down on a phone | በወረቀት መዝገብ ላይ የተጻፈ ሒሳብ በስልክ ላይ ሲመዘገብ | (same) | ኣብ ወረቐት ዝተጻሕፈ ሒሳብ ኣብ ስልኪ ክምዝገብ ከሎ | (same) | New | needs Meseret |

### landing

| Key | English | Current Amharic | Proposed Amharic | Current Tigrigna | Proposed Tigrigna | Reason | Status |
|---|---|---|---|---|---|---|---|
| `landing.skip` | Skip to main content | ወደ ዋናው ይዘት ይለፉ | (same) | ናብ ቀንዲ ትሕዝቶ ሕለፉ | (same) | New | needs Meseret |
| `landing.login` | Log in | ይግቡ | (same) | እተዉ | (same) | New | needs Meseret |
| `landing.language` | Language | ቋንቋ | (same) | ቋንቋ | (same) | New | needs Meseret |
| `landing.start` | Start now | አሁን ይጀምሩ | (same) | ሕጂ ጀምሩ | (same) | New | needs Meseret |
| `landing.startNote` | You only need a phone number and a password. | ስልክ ቁጥርና የይለፍ ቃል ብቻ ያስፈልጋል። | (same) | ቁጽሪ ስልክን መሕለፊ ቃልን ጥራይ የድሊ። | (same) | New | needs Meseret |
| `landing.hero.title` | Write your shop's sales, spending and debts on your phone | የሱቅዎን ሽያጭ፣ ወጪና ዕዳ በስልክዎ ይመዝግቡ (was የሱቅዎ የዕለት ገንዘብ እና የብድር መዝገብ።) | (same) | ናይ ድኳንኩም መሸጣ፣ ወጻእን ዕዳን ብስልክኹም መዝግቡ (was ናይ ድኳንኩም ናይ መዓልቲ ገንዘብን ዕዳን መዝገብ።) | (same) | Changed | needs Meseret |
| `landing.hero.text` | It works like your paper book. Write the day's money in the evening and see at once who owes you. | እንደ ወረቀት መዝገብዎ ነው። የቀኑን ሒሳብ ማታ ይጻፉ፣ ማን ስንት ዕዳ እንዳለበት ወዲያው ይመልከቱ። | (same) | ከም ናይ ወረቐት መዝገብኩም እዩ። ናይ መዓልቲ ሒሳብ ምሸት ጽሓፉ፣ መን ክንደይ ዕዳ ከም ዘለዎ ብኡንብኡ ርኣዩ። | (same) | New | needs Meseret |
| `landing.demo.paper` | On paper | በወረቀት | (same) | ኣብ ወረቐት | (same) | New | needs Meseret |
| `landing.demo.phone` | On your phone | በስልክዎ | (same) | ኣብ ስልክኹም | (same) | New | needs Meseret |
| `landing.demo.note` | The numbers and names are only examples. | ቁጥሮቹና ስሞቹ ለምሳሌ ብቻ ናቸው። | (same) | ቁጽርታትን ኣስማትን ንኣብነት ጥራይ እዮም። | (same) | New | needs Meseret |
| `landing.demo.sales` | Sales | ሽያጭ | (same) | መሸጣ | (same) | New | needs Meseret |
| `landing.demo.bought` | Bought sugar | ስኳር ገዛሁ | (same) | ሽኮር ዓዲገ | (same) | New | needs Meseret |
| `landing.demo.credit` | Abebe, on credit | አበበ በዱቤ | (same) | ኣበበ ብልቓሕ | (same) | New | needs Meseret |
| `landing.demo.debts` | Customer debts | የደንበኞች ዕዳ | (same) | ዕዳ ዓማዊል | (same) | New | needs Meseret |
| `landing.demo.name1` | Abebe | አበበ | (same) | ኣበበ | (same) | New | needs Meseret |
| `landing.demo.items1` | 2 kg sugar, oil | 2 ኪሎ ስኳር፣ ዘይት | (same) | 2 ኪሎ ሽኮር፣ ዘይቲ | (same) | New | needs Meseret |
| `landing.demo.name2` | Sara | ሳራ | (same) | ሳራ | (same) | New | needs Meseret |
| `landing.demo.items2` | Teff | ጤፍ | (same) | ጣፍ | (same) | New | needs Meseret |
| `landing.demo.week` | This week | በዚህ ሳምንት | (same) | ኣብዚ ሰሙን | (same) | New | needs Meseret |
| `landing.debts.title` | Never forget who owes you | ማን ስንት ዕዳ እንዳለበት አይረሱም | (same) | መን ክንደይ ዕዳ ከም ዘለዎ ኣይትርስዑን | (same) | New | needs Meseret |
| `landing.debts.text` | Write it down when you give credit and when someone pays. It works out what is left. | በዱቤ ሲሰጡና ሲከፈልዎ ይጻፉ። የቀረውን ዕዳ ራሱ ያሰላል። | (same) | ብልቓሕ ክትህቡን ክትክፈሉን ከለኹም ጽሓፉ። ዝተረፈ ዕዳ ባዕሉ ይሕስቦ። | (same) | New | needs Meseret |
| `landing.reports.title` | See how the week and the month went | ሳምንቱና ወሩ እንዴት እንደሄደ ይመልከቱ | (same) | ሰሙንን ወርሕን ከመይ ከም ዝሓለፈ ርኣዩ | (same) | New | needs Meseret |
| `landing.reports.text` | Money in and money out, added up for you. You can download the report to print or send it. | የገባውና የወጣው ገንዘብ ተደምሮ ይታያል። ሪፖርቱን አውርደው ማተም ወይም መላክ ይችላሉ። | (same) | ዝኣተወን ዝወጸን ገንዘብ ተደሚሩ ይርአ። ጸብጻብ ኣውሪድኩም ክትሓትምዎ ወይ ክትልእክዎ ትኽእሉ። | (same) | New | needs Meseret |
| `landing.steps.title` | How do you start? | እንዴት ይጀምራሉ? | (same) | ከመይ ትጅምሩ? | (same) | New | needs Meseret |
| `landing.steps.title1` | Create an account | መለያ ይክፈቱ | (same) | ኣካውንት ክፈቱ | (same) | New | needs Meseret |
| `landing.steps.text1` | With your phone number and a password. | በስልክ ቁጥርዎና በይለፍ ቃል። | (same) | ብቑጽሪ ስልክኹምን መሕለፊ ቃልን። | (same) | New | needs Meseret |
| `landing.steps.title2` | Write the day's money in the evening | ማታ የቀኑን ሒሳብ ይጻፉ | (same) | ምሸት ናይ መዓልቲ ሒሳብ ጽሓፉ | (same) | New | needs Meseret |
| `landing.steps.text2` | How much came in and how much went out. | ስንት እንደገባና ስንት እንደወጣ። | (same) | ክንደይ ከም ዝኣተወን ክንደይ ከም ዝወጸን። | (same) | New | needs Meseret |
| `landing.steps.title3` | When you give credit, write the customer's name | በዱቤ ሲሰጡ የደንበኛውን ስም ይጻፉ | (same) | ብልቓሕ ክትህቡ ከለኹም ስም ዓሚል ጽሓፉ | (same) | New | needs Meseret |
| `landing.steps.text3` | When they pay, write that there too. | ሲከፍልም እዚያው ላይ ይጻፉ። | (same) | ክኸፍል ከሎ እውን ኣብኡ ጽሓፉ። | (same) | New | needs Meseret |
| `landing.facts.title` | Good to know before you start | ከመጀመርዎ በፊት ይወቁ | (same) | ቅድሚ ምጅማርኩም ፍለጡ | (same) | New | needs Meseret |
| `landing.facts.offlineQ` | What if there is no internet? | ኢንተርኔት ከሌለ? | (same) | ኢንተርኔት እንተዘየለ? | (same) | New | needs Meseret |
| `landing.facts.offlineA` | You cannot save anything then. The app tells you so, and you save when the internet is back. | ያኔ መመዝገብ አይቻልም። መተግበሪያው ይነግርዎታል፣ ኢንተርኔት ሲመለስ ይመዘግባሉ። | (same) | ሽዑ ምምዝጋብ ኣይከኣልን። እቲ መተግበሪ ክነግረኩም እዩ፣ ኢንተርኔት ምስ ተመልሰ ትምዝግቡ። | (same) | New | needs Meseret |
| `landing.facts.privateQ` | Who can see my book? | መዝገቤን ማን ያያል? | (same) | መዝገበይ መን ይርእዮ? | (same) | New | needs Meseret |
| `landing.facts.privateA` | It opens only with your phone number and password. Other shops cannot see it. | የሚከፈተው በእርስዎ ስልክ ቁጥርና የይለፍ ቃል ብቻ ነው። ሌሎች ሱቆች አያዩትም። | (same) | ብቑጽሪ ስልክኹምን መሕለፊ ቃልኩምን ጥራይ ይኽፈት። ካልኦት ድኳናት ኣይርእይዎን። | (same) | New | needs Meseret |
| `landing.facts.mistakeQ` | What if I make a mistake? | ከተሳሳትኩ? | (same) | እንተተጋጊየ? | (same) | New | needs Meseret |
| `landing.facts.mistakeA` | You can correct or delete what you wrote. | የጻፉትን ማስተካከል ወይም መሰረዝ ይችላሉ። | (same) | ዝጸሓፍክምዎ ከተስተኻኽሉ ወይ ክትስርዙ ትኽእሉ። | (same) | New | needs Meseret |
| `landing.facts.calendarQ` | Which calendar and language? | ቀኑና ቋንቋውስ? | (same) | ዕለትን ቋንቋን ከ? | (same) | New | needs Meseret |
| `landing.facts.calendarA` | Ethiopian or Gregorian dates, as you choose. Amharic, Tigrigna and English. | የኢትዮጵያ ቀን መቁጠሪያ። አማርኛ፣ ትግርኛና እንግሊዝኛ። | (same) | ናይ ኢትዮጵያ ዓውደ ኣዋርሕ። ትግርኛ፣ ኣምሓርኛን እንግሊዝኛን። | (same) | New | needs Meseret |
| `landing.end.title` | Write today's money down tonight | የዛሬን ሒሳብ ዛሬ ማታ ይጻፉ | (same) | ናይ ሎሚ ሒሳብ ሎሚ ምሸት ጽሓፉ | (same) | New | needs Meseret |
| `landing.footer` | An account book made for small shops. | ለትንንሽ ሱቆች የተሰራ የሒሳብ መዝገብ። | (same) | ንናእሽቱ ድኳናት ዝተሰርሐ ናይ ሒሳብ መዝገብ። | (same) | New | needs Meseret |
| `landing.notFound.start` | Go to the start page | ወደ መጀመሪያው ገጽ | (same) | ናብ መጀመርታ ገጽ | (same) | New | needs Meseret |
| `landing.notFound.book` | Open my book | መዝገቤን ክፈት | (same) | መዝገበይ ክፈት | (same) | New | needs Meseret |

### draft

| Key | English | Current Amharic | Proposed Amharic | Current Tigrigna | Proposed Tigrigna | Reason | Status |
|---|---|---|---|---|---|---|---|
| `draft.restored` | You typed this before and did not save it. | ይህን ቀደም ሲል ጽፈው አልመዘገቡትም። | (same) | እዚ ቅድሚ ሕጂ ጽሒፍኩሞ ግን ኣይመዝገብኩሞን። | (same) | New | needs Meseret |
| `draft.startFresh` | Start fresh | ከአዲስ ጀምር | (same) | ከም ሓድሽ ጀምር | (same) | New | needs Meseret |
