(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[4215],{28547:(e,t,a)=>{"use strict";a.r(t),a.d(t,{default:()=>o});var r=a(30155),s=a(44975),n=a.n(s),i=a(82359);let l={title:"Understanding Date Values",description:"It's important to understand how dates are stored and displayed in React Calendar DateTime Picker. Starting from v2.x, the `onChange` callback provides three parameters for maximum flexibility.",dateObjectFormat:{title:"Date Object Format",description:"The library stores dates as `Day` objects internally. The `onChange` callback receives three parameters:",code:`interface Day {
  year: number      // e.g., 2025
  month: number     // 1-12 (not 0-11 like JavaScript Date)
  day: number       // 1-31
  hour?: number     // Optional: 0-23 (for time selection)
  minute?: number   // Optional: 0-59 (for time selection)
}

// onChange callback signature (v2.x):
onChange: (
  normalizedValue: Day | Range | Multi | null,  // Internal Day object
  jsDate: Date | RangeDate | Date[] | null,      // JavaScript Date (always Gregorian)
  formattedString: string | null                 // Formatted string
) => void`},singleDateExample:{title:"Example: Single Date",description:"When you select a date, the `onChange` callback provides three values:",code:`import { useState } from 'react'
import { DtPicker } from 'react-calendar-datetime-picker'
import type { Day } from 'react-calendar-datetime-picker'

function App() {
  const [date, setDate] = useState<Day | null>(null)
  const [jsDate, setJsDate] = useState<Date | null>(null)
  const [formatted, setFormatted] = useState<string | null>(null)

  return (
    <DtPicker
      onChange={(normalizedValue, jsDate, formattedString) => {
        setDate(normalizedValue)      // { year: 2025, month: 12, day: 2 }
        setJsDate(jsDate)             // Date(2025-12-02)
        setFormatted(formattedString) // "2025/12/02"
      }}
    />
  )
}

// After selecting December 2, 2025:
// normalizedValue = { year: 2025, month: 12, day: 2 }
// jsDate = Date(2025-12-02)  // Always Gregorian, even for Jalali calendar
// formattedString = "2025/12/02"  // Based on dateFormat prop`,important:{title:"Important:",content:"The `onChange` callback now provides three parameters: (1) the internal `Day` object maintaining calendar system integrity, (2) a JavaScript `Date` object always in Gregorian calendar (useful for API calls), and (3) a pre-formatted string ready for display. This gives you maximum flexibility to choose which format to use based on your needs."}},dateRangeFormat:{title:"Date Range Format",description:"For range selection, the `onChange` callback receives a `Range` object, a `RangeDate` object with JavaScript Dates, and a formatted string:",code:`interface Range {
  from: Day      // Start date
  to: Day | null // End date (null when selecting start)
}

interface RangeDate {
  from: Date | null  // JavaScript Date (always Gregorian)
  to: Date | null    // JavaScript Date (always Gregorian)
}

// Example onChange callback:
onChange={(normalizedValue, jsDate, formattedString) => {
  // normalizedValue = { from: Day, to: Day }
  // jsDate = { from: Date, to: Date }
  // formattedString = "from 2025/12/01 to 2025/12/15"
}}

// Example values:
// normalizedValue = {
//   from: { year: 2025, month: 12, day: 1 },
//   to: { year: 2025, month: 12, day: 15 }
// }
// jsDate = {
//   from: Date(2025-12-01),
//   to: Date(2025-12-15)
// }
// formattedString = "from 2025/12/01 to 2025/12/15"`},multipleDatesFormat:{title:"Multiple Dates Format",description:"For multiple date selection, the `onChange` callback receives an array of `Day` objects, an array of JavaScript Dates, and a formatted string:",code:`type Multi = Day[]

// Example onChange callback:
onChange={(normalizedValue, jsDate, formattedString) => {
  // normalizedValue = Day[]
  // jsDate = Date[]
  // formattedString = dates separated by " + " (e.g., "2025/12/01,2025/12/05,2025/12/10")
  // or single date string if only one date is selected
}}

// Example values:
// normalizedValue = [
//   { year: 2025, month: 12, day: 1 },
//   { year: 2025, month: 12, day: 5 },
//   { year: 2025, month: 12, day: 10 }
// ]
// jsDate = [
//   Date(2025-12-01),
//   Date(2025-12-05),
//   Date(2025-12-10)
// ]
// formattedString = "2025/12/01 + 2025/12/05 + 2025/12/10"`},customDisplayFormat:{title:"Custom Display Format",description:"You can customize how dates are displayed using the `dateFormat` prop. The `formattedString` parameter in `onChange` will use this format:",code:`<DtPicker
  onChange={(normalizedValue, jsDate, formattedString) => {
    console.log(normalizedValue)  // { year: 2025, month: 12, day: 2 }
    console.log(jsDate)           // Date(2025-12-02)
    console.log(formattedString)  // "02/12/2025" (uses dateFormat)
  }}
  dateFormat="DD/MM/YYYY"  // Custom format
/>

// The formattedString parameter respects:
// - dateFormat prop (e.g., "DD/MM/YYYY", "MM-DD-YYYY", "YYYY-MM-DD HH:mm")
// - locale prop (Persian numerals for 'fa', Latin for others)
// Time format is determined by dateFormat tokens: HH (24-hour) or hh (12-hour)`,tip:{title:"Tip:",content:"The `formattedString` parameter is automatically generated based on your `dateFormat` and `locale` props. The time format (12-hour vs 24-hour) is determined by the tokens in `dateFormat` (`HH` for 24-hour, `hh` with `A`/`a` for 12-hour), so you don't need to format dates manually. For more information about data types and their structures, see the Types documentation."}},jalaliConversion:{title:"Jalali Calendar Conversion",description:"When using Jalali calendar, the `jsDate` parameter always contains Gregorian dates for API compatibility:",code:`<DtCalendar
  calendarSystem="jalali"
  onChange={(normalizedValue, jsDate, formattedString) => {
    // normalizedValue = { year: 1402, month: 3, day: 11 }  // Jalali
    // jsDate = Date(2023-06-01)                            // Gregorian
    // formattedString = "1402/03/11"                      // Jalali format
    
    // Use normalizedValue for internal logic (maintains calendar system)
    // Use jsDate for API calls (always Gregorian)
    // Use formattedString for display (respects locale and format)
  }}
/>`,important:{title:"Important:",content:"The `jsDate` parameter is always in Gregorian calendar, even when using Jalali calendar. This ensures compatibility with standard JavaScript Date APIs and backend systems that expect Gregorian dates. The `normalizedValue` maintains the original calendar system (Jalali or Gregorian) for internal consistency."}},nextSteps:[{href:"/getting-started",text:"Read the Quick Start guide",description:"to learn basic usage"},{href:"/types",text:"Learn about data types",description:"and their structures"},{href:"/examples",text:"View interactive examples",description:"to see the component in action"}]};function o(){return(0,r.jsx)("div",{className:"max-w-4xl mx-auto px-2 sm:px-6 py-12",children:(0,r.jsxs)("div",{className:"prose prose-lg max-w-none",children:[(0,r.jsx)(i.Qp,{children:"GET STARTED >"}),(0,r.jsx)("h1",{children:l.title}),(0,r.jsx)("p",{children:l.description}),(0,r.jsx)("h2",{children:l.dateObjectFormat.title}),(0,r.jsx)("p",{children:l.dateObjectFormat.description}),(0,r.jsx)(i.NG,{language:"typescript",code:l.dateObjectFormat.code,className:"mb-4"}),(0,r.jsx)("h2",{children:l.singleDateExample.title}),(0,r.jsx)("p",{children:l.singleDateExample.description}),(0,r.jsx)(i.NG,{language:"tsx",code:l.singleDateExample.code,className:"mb-4"}),(0,r.jsx)(i.tk,{children:(0,r.jsxs)("p",{className:"text-sm text-gray-200",children:[(0,r.jsx)("strong",{children:l.singleDateExample.important.title})," ",l.singleDateExample.important.content]})}),(0,r.jsx)("h2",{children:l.dateRangeFormat.title}),(0,r.jsx)("p",{children:l.dateRangeFormat.description}),(0,r.jsx)(i.NG,{language:"typescript",code:l.dateRangeFormat.code,className:"mb-4"}),(0,r.jsx)("h2",{children:l.multipleDatesFormat.title}),(0,r.jsx)("p",{children:l.multipleDatesFormat.description}),(0,r.jsx)(i.NG,{language:"typescript",code:l.multipleDatesFormat.code,className:"mb-4"}),(0,r.jsx)("h2",{children:l.customDisplayFormat.title}),(0,r.jsx)("p",{children:l.customDisplayFormat.description}),(0,r.jsx)(i.NG,{language:"tsx",code:l.customDisplayFormat.code,className:"mb-4"}),(0,r.jsx)(i.w4,{variant:"tip",children:(0,r.jsxs)("p",{className:"text-sm text-gray-200",children:[(0,r.jsx)("strong",{children:l.customDisplayFormat.tip.title})," ",l.customDisplayFormat.tip.content," ",(0,r.jsx)(n(),{href:"/types",className:"text-accent-light hover:text-accent-light-hover underline",children:"Types"})," ","documentation."]})}),(0,r.jsx)("h2",{children:l.jalaliConversion.title}),(0,r.jsx)("p",{children:l.jalaliConversion.description}),(0,r.jsx)(i.NG,{language:"tsx",code:l.jalaliConversion.code,className:"mb-4"}),(0,r.jsx)(i.tk,{children:(0,r.jsxs)("p",{className:"text-sm text-gray-200",children:[(0,r.jsx)("strong",{children:l.jalaliConversion.important.title})," ",l.jalaliConversion.important.content]})}),(0,r.jsx)(i.hg,{title:"Next Steps",items:l.nextSteps,variant:"next-steps",headingLevel:2})]})})}},63700:(e,t,a)=>{Promise.resolve().then(a.bind(a,28547))},79137:(e,t,a)=>{"use strict";a.d(t,{k:()=>n});var r=a(30155);a(17147);var s=a(82359);let n=({categoryName:e,source:t="examples",internationalizationContent:a,examplesContent:n})=>{let i=("internationalization"===t||"accessibility"===t?a:n)[e];if(!i)return null;let l=e=>e.split("`").map((e,t)=>t%2==1?(0,r.jsx)("code",{className:"px-1 py-0.5 bg-gray-100 dark:bg-gray-800 rounded text-sm",children:e},t):(0,r.jsx)("span",{children:e},t));return(0,r.jsxs)("div",{className:"mb-8 space-y-4",children:[i.intro&&(0,r.jsx)("p",{className:"text-gray-600 dark:text-gray-400 text-lg",children:l(i.intro)}),i.typeDefinitions&&i.typeDefinitions.length>0&&(0,r.jsx)(r.Fragment,{children:i.typeDefinitions.map((e,t)=>(0,r.jsx)(s.I5,{definition:e,className:0===t?"mb-4":""},t))}),i.details&&i.details.length>0&&(0,r.jsx)("div",{className:"text-gray-600 dark:text-gray-400",children:i.details.map((e,t)=>(0,r.jsxs)("div",{className:t>0?"mt-4":"",children:[e.title&&(0,r.jsx)("p",{className:"font-semibold mb-2 text-gray-900 dark:text-gray-100",children:e.title}),(0,r.jsx)("div",{className:"space-y-2",children:e.content.split("\n").map((e,t)=>{let a=e.trim();if(!a)return null;let s=e.match(/^(\s*)/),n=s?s[1].length/2:0;if(a.startsWith("•")){let e=a.substring(1).trim(),s=e.match(/^(\w+)\s*-\s*(.+)$/);if(s){let[,e,a]=s;return(0,r.jsxs)("div",{className:"ml-4 text-gray-600 dark:text-gray-400",style:{marginLeft:`${1.5*n+1}rem`},children:["•"," ",(0,r.jsx)("strong",{className:"text-gray-900 dark:text-gray-100",children:e})," ","- ",l(a)]},t)}return(0,r.jsxs)("div",{className:"ml-4 text-gray-600 dark:text-gray-400",style:{marginLeft:`${1.5*n+1}rem`},children:["• ",l(e)]},t)}return(0,r.jsx)("p",{className:"text-gray-600 dark:text-gray-400",style:{marginLeft:`${1.5*n}rem`},children:l(a)},t)})})]},t))}),i.extraContent&&(0,r.jsx)("div",{children:i.extraContent}),"Constraints"===e&&(0,r.jsx)(s.L7,{children:(0,r.jsxs)("p",{className:"text-sm text-gray-700 dark:text-gray-200",children:[(0,r.jsx)("strong",{children:"Note:"})," All date inputs are automatically normalized to"," ",(0,r.jsx)("code",{className:"px-1 py-0.5 bg-gray-100 dark:bg-gray-800 rounded text-sm",children:"Day"})," ","objects based on the calendar system. Disabled dates are visually distinct and cannot be selected."]})}),"Display Options"===e&&(0,r.jsx)(s.L7,{children:(0,r.jsxs)("p",{className:"text-sm text-gray-700 dark:text-gray-200",children:[(0,r.jsx)("strong",{children:"Note:"})," To customize the labels of preset range buttons, see"," ",(0,r.jsx)("a",{href:"/internationalization#preset-ranges",className:"text-blue-600 dark:text-blue-400 hover:underline",children:"Internationalization - Preset Ranges"}),"."]})}),"Multiple Months"===e&&(0,r.jsx)(s.L7,{children:(0,r.jsxs)("p",{className:"text-sm text-gray-700 dark:text-gray-200",children:[(0,r.jsx)("strong",{children:"Note:"})," Multiple months are especially useful for range selection, as users can easily see and select dates across month boundaries."]})}),"Time"===e&&(0,r.jsx)(s.tk,{children:(0,r.jsxs)("p",{className:"text-sm text-gray-700 dark:text-gray-200",children:[(0,r.jsx)("strong",{children:"Important:"})," The time values in the"," ",(0,r.jsx)("code",{className:"px-1 py-0.5 bg-gray-100 dark:bg-gray-800 rounded text-sm",children:"Day"})," ","type are always stored in 24-hour format (0-23), regardless of the display format specified in"," ",(0,r.jsx)("code",{className:"px-1 py-0.5 bg-gray-100 dark:bg-gray-800 rounded text-sm",children:"dateFormat"}),". When using 12-hour format tokens (",(0,r.jsx)("code",{className:"px-1 py-0.5 bg-gray-100 dark:bg-gray-800 rounded text-sm",children:"hh"})," ","with"," ",(0,r.jsx)("code",{className:"px-1 py-0.5 bg-gray-100 dark:bg-gray-800 rounded text-sm",children:"A"})," ","or"," ",(0,r.jsx)("code",{className:"px-1 py-0.5 bg-gray-100 dark:bg-gray-800 rounded text-sm",children:"a"}),"), the component automatically converts between 12-hour display and 24-hour storage."]})})]})}},82359:(e,t,a)=>{"use strict";a.d(t,{Qp:()=>i.Breadcrumb,NG:()=>r.CodeBlock,YU:()=>o.ExampleRenderer,hg:()=>m.FeatureList,tk:()=>c.Important,w4:()=>s.InfoBox,xU:()=>p,L7:()=>d.Note,X3:()=>n.SectionHeader,I5:()=>l.TypeDefinition});var r=a(40340),s=a(5497),n=a(93976),i=a(11949),l=a(25093);a(7950),a(93388);var o=a(20185),d=a(88298),c=a(35592),m=a(15468);a(79137);var g=a(30155);a(17147);let p=({title:e,shortcuts:t})=>(0,g.jsxs)("div",{className:"border border-border rounded-lg p-4 bg-bg-tertiary",children:[(0,g.jsx)("h4",{className:"font-medium text-gray-900 dark:text-white mb-2",children:e}),(0,g.jsx)("ul",{className:"text-sm text-gray-700 dark:text-gray-300 space-y-1",children:t.map((e,t)=>(0,g.jsxs)("li",{children:[(0,g.jsx)("kbd",{className:"px-2 py-1 bg-bg-primary border border-border rounded text-xs text-gray-900 dark:text-gray-200",children:e.key}),e.alternative&&(0,g.jsxs)(g.Fragment,{children:[" ","or"," ",(0,g.jsx)("kbd",{className:"px-2 py-1 bg-bg-primary border border-border rounded text-xs text-gray-900 dark:text-gray-200",children:e.alternative})]})," ","- ",e.description]},t))})]})}},e=>{e.O(0,[7409,3994,986,4933,6037,7358],()=>e(e.s=63700)),_N_E=e.O()}]);