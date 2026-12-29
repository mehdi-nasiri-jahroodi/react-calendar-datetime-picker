(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[1533],{55659:(e,t,a)=>{"use strict";a.r(t),a.d(t,{default:()=>i});var r=a(30155),s=a(82359);let n={basicUsageIntro:"Welcome to the React Calendar DateTime Picker documentation! This page will give you an introduction to 80% of the React Calendar concepts that you will use on a daily basis.",basicUsage:{title:"Basic Usage",intro:"The library provides two main components: `DtPicker` (a date picker with input field) and `DtCalendar` (a standalone calendar component).",dtPicker:{title:"Date Picker (DtPicker)",description:"The DtPicker component includes an input field that opens a calendar modal when clicked:",code:`import React, { useState } from 'react'
import { DtPicker } from 'react-calendar-datetime-picker'
import type { Day } from 'react-calendar-datetime-picker'
import 'react-calendar-datetime-picker/style.css'

function App() {
  const [date, setDate] = useState<Day | null>(null)

  return (
    <DtPicker
      initValue={date}
      onChange={setDate}
      placeholder="Select a date"
    />
  )
}`},dtCalendar:{title:"Standalone Calendar (DtCalendar)",description:"The DtCalendar component provides a calendar without an input field:",code:`import React, { useState } from 'react'
import { DtCalendar } from 'react-calendar-datetime-picker'
import type { Day } from 'react-calendar-datetime-picker'
import 'react-calendar-datetime-picker/style.css'

function App() {
  const [date, setDate] = useState<Day | null>(null)

  return (
    <DtCalendar
      initValue={date}
      onChange={setDate}
    />
  )
}`}},calendarTypes:{title:"Calendar Types",intro:"The library supports different selection modes:",types:[{title:"Single Date Selection",code:`<DtPicker
  type="single"
  onChange={setDate}
/>`},{title:"Date Range Selection",code:`<DtPicker
  type="range"
  onChange={setDateRange}
/>`},{title:"Multiple Date Selection",code:`<DtPicker
  type="multi"
  onChange={setMultipleDates}
/>`},{title:"Week Selection",code:`<DtPicker
  type="week"
  onChange={setWeek}
/>`}]},calendarLocales:{title:"Calendar Locales",intro:"Choose between Gregorian (English) and Jalali (Persian) calendars:",gregorian:{title:"Gregorian Calendar",code:`<DtPicker
  calendarSystem="gregorian"
  onChange={setDate}
/>`},jalali:{title:"Jalali (Persian) Calendar",code:`<DtPicker
  calendarSystem="jalali"
  onChange={setDate}
/>`},note:"When using Persian locale (fa), make sure to include the Persian fonts in your project for proper display."},timeSelection:{title:"Time Selection",intro:"Enable time selection with customizable format:",code:`<DtPicker
  withTime={true}
  dateFormat="YYYY-MM-DD HH:mm"
  onChange={setDateTime}
/>`},dateConstraints:{title:"Date Constraints",intro:"Restrict selectable dates using constraints:",code:`<DtPicker
  constraints={{
    minDate: new Date(),
    maxDate: new Date(2025, 11, 31),
    disabledDates: [
      new Date(2024, 11, 25),
      new Date(2024, 11, 26)
    ]
  }}
  onChange={setDate}
/>`,important:"When using JavaScript's `Date` object (e.g., in constraints), remember that months are 0-indexed (January is 0, December is 11). However, the library's `Day` object uses 1-indexed months (January is 1, December is 12)."},nextSteps:[{href:"/installation",text:"Install the package",description:"and learn about date value formats"},{href:"/types",text:"Understand data types",description:"and how dates are structured"},{href:"/examples",text:"View interactive examples",description:"to see the component in action"},{href:"/api-reference",text:"Check the API reference",description:"for detailed prop documentation"},{href:"/customization",text:"Learn about customization options",description:"for theming and styling"},{href:"/accessibility",text:"Read about accessibility features",description:"for inclusive design"}],tip:"All examples in this documentation are interactive. You can modify the props and see the changes in real-time."};function i(){return(0,r.jsx)("div",{className:"max-w-4xl mx-auto px-2 sm:px-6 py-12",children:(0,r.jsxs)("div",{className:"prose prose-lg max-w-none",children:[(0,r.jsx)(s.Qp,{children:"LEARN REACT CALENDAR >"}),(0,r.jsx)("h1",{children:"Quick Start"}),(0,r.jsx)("p",{children:n.basicUsageIntro}),(0,r.jsx)("h2",{children:n.basicUsage.title}),(0,r.jsx)("p",{children:n.basicUsage.intro}),(0,r.jsx)("h3",{children:n.basicUsage.dtPicker.title}),(0,r.jsx)("p",{children:n.basicUsage.dtPicker.description}),(0,r.jsx)(s.NG,{language:"tsx",code:n.basicUsage.dtPicker.code,className:"mb-4"}),(0,r.jsx)("h3",{children:n.basicUsage.dtCalendar.title}),(0,r.jsx)("p",{children:n.basicUsage.dtCalendar.description}),(0,r.jsx)(s.NG,{language:"tsx",code:n.basicUsage.dtCalendar.code,className:"mb-4"}),(0,r.jsx)("h2",{children:n.calendarTypes.title}),(0,r.jsx)("p",{children:n.calendarTypes.intro}),n.calendarTypes.types.map((e,t)=>(0,r.jsxs)("div",{children:[(0,r.jsx)("h3",{children:e.title}),(0,r.jsx)(s.NG,{language:"tsx",code:e.code,className:"mb-4"})]},t)),(0,r.jsx)("h2",{children:n.calendarLocales.title}),(0,r.jsx)("p",{children:n.calendarLocales.intro}),(0,r.jsx)("h3",{children:n.calendarLocales.gregorian.title}),(0,r.jsx)(s.NG,{language:"tsx",code:n.calendarLocales.gregorian.code,className:"mb-4"}),(0,r.jsx)("h3",{children:n.calendarLocales.jalali.title}),(0,r.jsx)(s.NG,{language:"tsx",code:n.calendarLocales.jalali.code,className:"mb-4"}),(0,r.jsx)(s.L7,{children:(0,r.jsxs)("p",{className:"text-sm text-gray-200",children:[(0,r.jsx)("strong",{children:"Note:"})," ",n.calendarLocales.note]})}),(0,r.jsx)("h2",{children:n.timeSelection.title}),(0,r.jsx)("p",{children:n.timeSelection.intro}),(0,r.jsx)(s.NG,{language:"tsx",code:n.timeSelection.code,className:"mb-4"}),(0,r.jsx)("h2",{children:n.dateConstraints.title}),(0,r.jsx)("p",{children:n.dateConstraints.intro}),(0,r.jsx)(s.NG,{language:"tsx",code:n.dateConstraints.code,className:"mb-4"}),(0,r.jsx)(s.tk,{children:(0,r.jsxs)("p",{className:"text-sm text-gray-200",children:[(0,r.jsx)("strong",{children:"Important:"})," ",n.dateConstraints.important]})}),(0,r.jsx)(s.hg,{title:"Next Steps",items:n.nextSteps,variant:"next-steps",headingLevel:2}),(0,r.jsx)(s.w4,{variant:"tip",children:(0,r.jsxs)("p",{className:"text-sm text-gray-200",children:[(0,r.jsx)("strong",{children:"Tip:"})," ",n.tip]})})]})})}},79137:(e,t,a)=>{"use strict";a.d(t,{k:()=>n});var r=a(30155);a(17147);var s=a(82359);let n=({categoryName:e,source:t="examples",internationalizationContent:a,examplesContent:n})=>{let i=("internationalization"===t||"accessibility"===t?a:n)[e];if(!i)return null;let l=e=>e.split("`").map((e,t)=>t%2==1?(0,r.jsx)("code",{className:"px-1 py-0.5 bg-gray-100 dark:bg-gray-800 rounded text-sm",children:e},t):(0,r.jsx)("span",{children:e},t));return(0,r.jsxs)("div",{className:"mb-8 space-y-4",children:[i.intro&&(0,r.jsx)("p",{className:"text-gray-600 dark:text-gray-400 text-lg",children:l(i.intro)}),i.typeDefinitions&&i.typeDefinitions.length>0&&(0,r.jsx)(r.Fragment,{children:i.typeDefinitions.map((e,t)=>(0,r.jsx)(s.I5,{definition:e,className:0===t?"mb-4":""},t))}),i.details&&i.details.length>0&&(0,r.jsx)("div",{className:"text-gray-600 dark:text-gray-400",children:i.details.map((e,t)=>(0,r.jsxs)("div",{className:t>0?"mt-4":"",children:[e.title&&(0,r.jsx)("p",{className:"font-semibold mb-2 text-gray-900 dark:text-gray-100",children:e.title}),(0,r.jsx)("div",{className:"space-y-2",children:e.content.split("\n").map((e,t)=>{let a=e.trim();if(!a)return null;let s=e.match(/^(\s*)/),n=s?s[1].length/2:0;if(a.startsWith("•")){let e=a.substring(1).trim(),s=e.match(/^(\w+)\s*-\s*(.+)$/);if(s){let[,e,a]=s;return(0,r.jsxs)("div",{className:"ml-4 text-gray-600 dark:text-gray-400",style:{marginLeft:`${1.5*n+1}rem`},children:["•"," ",(0,r.jsx)("strong",{className:"text-gray-900 dark:text-gray-100",children:e})," ","- ",l(a)]},t)}return(0,r.jsxs)("div",{className:"ml-4 text-gray-600 dark:text-gray-400",style:{marginLeft:`${1.5*n+1}rem`},children:["• ",l(e)]},t)}return(0,r.jsx)("p",{className:"text-gray-600 dark:text-gray-400",style:{marginLeft:`${1.5*n}rem`},children:l(a)},t)})})]},t))}),i.extraContent&&(0,r.jsx)("div",{children:i.extraContent}),"Constraints"===e&&(0,r.jsx)(s.L7,{children:(0,r.jsxs)("p",{className:"text-sm text-gray-700 dark:text-gray-200",children:[(0,r.jsx)("strong",{children:"Note:"})," All date inputs are automatically normalized to"," ",(0,r.jsx)("code",{className:"px-1 py-0.5 bg-gray-100 dark:bg-gray-800 rounded text-sm",children:"Day"})," ","objects based on the calendar system. Disabled dates are visually distinct and cannot be selected."]})}),"Display Options"===e&&(0,r.jsx)(s.L7,{children:(0,r.jsxs)("p",{className:"text-sm text-gray-700 dark:text-gray-200",children:[(0,r.jsx)("strong",{children:"Note:"})," To customize the labels of preset range buttons, see"," ",(0,r.jsx)("a",{href:"/internationalization#preset-ranges",className:"text-blue-600 dark:text-blue-400 hover:underline",children:"Internationalization - Preset Ranges"}),"."]})}),"Multiple Months"===e&&(0,r.jsx)(s.L7,{children:(0,r.jsxs)("p",{className:"text-sm text-gray-700 dark:text-gray-200",children:[(0,r.jsx)("strong",{children:"Note:"})," Multiple months are especially useful for range selection, as users can easily see and select dates across month boundaries."]})}),"Time"===e&&(0,r.jsx)(s.tk,{children:(0,r.jsxs)("p",{className:"text-sm text-gray-700 dark:text-gray-200",children:[(0,r.jsx)("strong",{children:"Important:"})," The time values in the"," ",(0,r.jsx)("code",{className:"px-1 py-0.5 bg-gray-100 dark:bg-gray-800 rounded text-sm",children:"Day"})," ","type are always stored in 24-hour format (0-23), regardless of the display format specified in"," ",(0,r.jsx)("code",{className:"px-1 py-0.5 bg-gray-100 dark:bg-gray-800 rounded text-sm",children:"dateFormat"}),". When using 12-hour format tokens (",(0,r.jsx)("code",{className:"px-1 py-0.5 bg-gray-100 dark:bg-gray-800 rounded text-sm",children:"hh"})," ","with"," ",(0,r.jsx)("code",{className:"px-1 py-0.5 bg-gray-100 dark:bg-gray-800 rounded text-sm",children:"A"})," ","or"," ",(0,r.jsx)("code",{className:"px-1 py-0.5 bg-gray-100 dark:bg-gray-800 rounded text-sm",children:"a"}),"), the component automatically converts between 12-hour display and 24-hour storage."]})})]})}},82359:(e,t,a)=>{"use strict";a.d(t,{Qp:()=>i.Breadcrumb,NG:()=>r.CodeBlock,YU:()=>c.ExampleRenderer,hg:()=>m.FeatureList,tk:()=>o.Important,w4:()=>s.InfoBox,xU:()=>p,L7:()=>d.Note,X3:()=>n.SectionHeader,I5:()=>l.TypeDefinition});var r=a(40340),s=a(5497),n=a(93976),i=a(11949),l=a(25093);a(7950),a(93388);var c=a(20185),d=a(88298),o=a(35592),m=a(15468);a(79137);var x=a(30155);a(17147);let p=({title:e,shortcuts:t})=>(0,x.jsxs)("div",{className:"border border-border rounded-lg p-4 bg-bg-tertiary",children:[(0,x.jsx)("h4",{className:"font-medium text-gray-900 dark:text-white mb-2",children:e}),(0,x.jsx)("ul",{className:"text-sm text-gray-700 dark:text-gray-300 space-y-1",children:t.map((e,t)=>(0,x.jsxs)("li",{children:[(0,x.jsx)("kbd",{className:"px-2 py-1 bg-bg-primary border border-border rounded text-xs text-gray-900 dark:text-gray-200",children:e.key}),e.alternative&&(0,x.jsxs)(x.Fragment,{children:[" ","or"," ",(0,x.jsx)("kbd",{className:"px-2 py-1 bg-bg-primary border border-border rounded text-xs text-gray-900 dark:text-gray-200",children:e.alternative})]})," ","- ",e.description]},t))})]})},83586:(e,t,a)=>{Promise.resolve().then(a.bind(a,55659))}},e=>{e.O(0,[7409,3994,986,4933,6037,7358],()=>e(e.s=83586)),_N_E=e.O()}]);