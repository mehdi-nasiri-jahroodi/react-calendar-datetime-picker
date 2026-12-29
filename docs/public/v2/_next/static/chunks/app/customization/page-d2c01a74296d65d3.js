(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[7884],{9981:(e,t,a)=>{"use strict";a.d(t,{$:()=>x});var r=a(30155),n=a(17147),s=a(82569),o=a(23601),i=a(61674),l=a(37895),d=a(93348),c=a(57879),m=a(94032),p=a(27687),h=a(47063),g=a(41108),u=a(74063);let x=e=>{let{initValue:t,onChange:a,onCalenderChange:x,type:y="single",withTime:b=!1,calendarSystem:f="gregorian",showWeekend:C=!1,weekStart:k,todayBtn:v=!1,presetRanges:w,enlargeSelectedDay:S=!0,dark:T=!1,constraints:j,calenderModalClass:D,customization:N,onError:L,onDateSelect:R,onMonthSelect:z,onYearSelect:M,onViewChange:P,onMonthNavigate:E,onGoToToday:I,numberOfMonths:B=1,locale:V,yearListStyle:W="grid"}=e,F=(0,h.$o)(e.dateFormat),{normalizedCalendarSystem:O,effectiveLocale:A,translations:Y,effectiveWeekStart:H}=(0,o.x)(f,V,k,N),{constraints:G,errors:K}=(0,n.useMemo)(()=>(0,m.u)(j,O,y),[j,O,y]),{value:U,errors:$}=(0,n.useMemo)(()=>(0,c.Il)(t,O,y,"initValue"),[t,O,y]),_=(0,n.useMemo)(()=>U&&G?(0,u.NW)(U,y,{minDate:G.minDate,maxDate:G.maxDate,disabledDates:G.disabledDates,isDateDisabled:G.isDateDisabled,calendarSystem:O})?U:null:U,[U,G,y,O]);(0,i.f)(K,$,L);let J=(0,n.useRef)(void 0);(0,n.useEffect)(()=>{if(J.current!==t&&_&&a&&!(0,c.rN)(t,_)){let t=(0,p.iL)(_,y,O),r=Y?.numbers||(A?(0,g.NT)(A):"latin"),n=Y?.labels?.from||"from",s=Y?.labels?.to||"to",o=(0,h.X2)(_,y,r,b,e.dateFormat,n,s);a(_,t,o)}J.current=t},[t,U,_,a,y,O,A,Y,b,e.dateFormat]);let{state:X,actions:q}=(0,l.T)({initValue:_,calendarSystem:O,type:y,onChange:a,onCalenderChange:x,withTime:b,numberOfMonths:B,weekStart:H,dateFormat:e.dateFormat,locale:A,translations:Y}),{handleDateSelect:Q,handleMonthSelect:Z,handleYearSelect:ee,handleViewChange:et,handleMonthNavigate:ea,handleGoToToday:er,handlePresetRangeSelect:en}=(0,d.G)({actions:q,onDateSelect:R,onMonthSelect:z,onYearSelect:M,onViewChange:P,onMonthNavigate:E,onGoToToday:I,type:y});return(0,r.jsx)("div",{className:`react-calendar-datetime-picker ${D||""}`,"data-theme":T?"dark":void 0,children:(0,r.jsx)(s._,{selectedValue:X.selectedValue,displayMonth:X.displayMonth,currentView:X.currentView,calendarSystem:O,locale:A,translations:Y,type:y,withTime:b,dateFormat:e.dateFormat,timeFormat:F,showWeekend:C,weekStart:H,todayBtn:v,enlargeSelectedDay:S,constraints:G,customization:N,numberOfMonths:B,yearListStyle:W,onDateSelect:Q,onTimeChange:q.updateTime,onMonthSelect:Z,onYearSelect:ee,onViewChange:et,onMonthNavigate:ea,onGoToToday:er,presetRanges:w,onPresetRangeSelect:en})})};x.displayName="DtCalendar"},46713:(e,t,a)=>{"use strict";a.r(t),a.d(t,{default:()=>w});var r=a(30155),n=a(16381),s=a(17147),o=a(19201),i=a(9981);a(87066);var l=a(20185),d=a(82359),c=a(79137),m=a(50462);let p=[{name:"--calendar-primary",lightTheme:"#009a17",darkTheme:"#16a34a",description:"Primary accent color",category:"primary"},{name:"--calendar-primary-hover",lightTheme:"#008213",darkTheme:"#15803d",description:"Primary color on hover",category:"primary"},{name:"--calendar-primary-light",lightTheme:"#a0f5ad",darkTheme:"#14532d",description:"Light variant of primary color",category:"primary"},{name:"--calendar-selected-day",lightTheme:"#03bf1f",darkTheme:"#16a34a",description:"Selected day color",category:"primary"},{name:"--calendar-today",lightTheme:"#029418",darkTheme:"#15803d",description:"Today indicator color",category:"primary"},{name:"--calendar-selected-range",lightTheme:"#a0f5ad",darkTheme:"#14532d",description:"Selected date range background",category:"primary"},{name:"--calendar-selected-range-color",lightTheme:"#008213",darkTheme:"#4ade80",description:"Selected date range border color",category:"primary"},{name:"--calendar-weekends",lightTheme:"#990000",darkTheme:"#f87171",description:"Weekend day text color",category:"primary"},{name:"--calendar-danger",lightTheme:"#dc3545",darkTheme:"#ef4444",description:"Danger color",category:"primary"},{name:"--calendar-bg",lightTheme:"#ffffff",darkTheme:"#1f2937",description:"Calendar background color",category:"background"},{name:"--calendar-bg-hover",lightTheme:"#f8f9fa",darkTheme:"#374151",description:"Hover background color",category:"background"},{name:"--calendar-bg-disabled",lightTheme:"#e4ebe5",darkTheme:"#374151",description:"Disabled date background",category:"background"},{name:"--calendar-bg-other-month",lightTheme:"#e4ebe5",darkTheme:"#111827",description:"Other month days background",category:"background"},{name:"--calendar-header-bg",lightTheme:"var(--calendar-primary)",darkTheme:"#1f2937",description:"Calendar header background",category:"background"},{name:"--calendar-text",lightTheme:"#444",darkTheme:"#f3f4f6",description:"Primary text color",category:"text"},{name:"--calendar-text-light",lightTheme:"#666",darkTheme:"#e5e7eb",description:"Light text color",category:"text"},{name:"--calendar-text-lighter",lightTheme:"#aaa",darkTheme:"#9ca3af",description:"Lighter text color",category:"text"},{name:"--calendar-text-disabled",lightTheme:"#aebfa9",darkTheme:"#6b7280",description:"Disabled text color",category:"text"},{name:"--calendar-text-header",lightTheme:"#ffffff",darkTheme:"#ffffff",description:"Header text color",category:"text"},{name:"--calendar-text-day-names",lightTheme:"#aaa",darkTheme:"#9ca3af",description:"Day names text color",category:"text"},{name:"--calendar-text-other-month",lightTheme:"#aebfa9",darkTheme:"#6b7280",description:"Other month days text color",category:"text"},{name:"--calendar-icon-color",lightTheme:"#c9c9c9",darkTheme:"#9ca3af",description:"Icon color",category:"text"},{name:"--calendar-header-text-font-size",lightTheme:"18px",darkTheme:"18px",description:"Header text font size (month/year buttons and titles)",category:"font-size"},{name:"--calendar-cell-font-size",lightTheme:"16px",darkTheme:"16px",description:"Default grid cell font size",category:"font-size"},{name:"--calendar-cell-font-size-selected",lightTheme:"18px",darkTheme:"18px",description:"Selected cell font size (when enlarged)",category:"font-size"},{name:"--calendar-month-view-font-size",lightTheme:"14px",darkTheme:"14px",description:"Month view default font size",category:"font-size"},{name:"--calendar-month-view-font-size-selected",lightTheme:"22px",darkTheme:"22px",description:"Month view selected font size",category:"font-size"},{name:"--calendar-year-view-font-size",lightTheme:"14px",darkTheme:"14px",description:"Year view default font size",category:"font-size"},{name:"--calendar-year-view-font-size-selected",lightTheme:"22px",darkTheme:"22px",description:"Year view selected font size",category:"font-size"},{name:"--calendar-footer-btn-font-size",lightTheme:"16px",darkTheme:"16px",description:"Footer buttons font size (Today button and preset range buttons)",category:"font-size"},{name:"--calendar-border",lightTheme:"#dee2e6",darkTheme:"#374151",description:"Border color",category:"border"},{name:"--calendar-border-focus",lightTheme:"#009a17",darkTheme:"#16a34a",description:"Focus border color",category:"border"},{name:"--calendar-spacing-xs",lightTheme:"0.25rem",darkTheme:"0.25rem",description:"Extra small spacing",category:"spacing"},{name:"--calendar-spacing-sm",lightTheme:"0.5rem",darkTheme:"0.5rem",description:"Small spacing",category:"spacing"},{name:"--calendar-spacing-md",lightTheme:"1rem",darkTheme:"1rem",description:"Medium spacing",category:"spacing"},{name:"--calendar-spacing-lg",lightTheme:"1.5rem",darkTheme:"1.5rem",description:"Large spacing",category:"spacing"},{name:"--calendar-radius-sm",lightTheme:"4px",darkTheme:"4px",description:"Small border radius",category:"border-radius"},{name:"--calendar-radius-md",lightTheme:"8px",darkTheme:"8px",description:"Medium border radius",category:"border-radius"},{name:"--calendar-radius-lg",lightTheme:"16px",darkTheme:"16px",description:"Large border radius",category:"border-radius"},{name:"--calendar-cell-size",lightTheme:"44px",darkTheme:"44px",description:"Grid cell size - controls calendar grid scaling (calendar width = cell-size \xd7 7). Header and footer remain unchanged.",category:"modal-width"},{name:"--calendar-transition",lightTheme:"all 0.2s ease-in-out",darkTheme:"all 0.2s ease-in-out",description:"Transition timing and easing",category:"transitions"}],h={primary:"Colors",background:"Background colors",text:"Text colors",border:"Border colors",spacing:"Spacing","border-radius":"Border radius","modal-width":"Grid cell size","font-size":"Font sizes",shadows:"Shadows",transitions:"Transitions"},g=["primary","background","text","border"],u={title:"Color Variables",columns:[{header:"Variable",key:"variable"},{header:"Light Theme Default",key:"lightTheme"},{header:"Dark Theme Default",key:"darkTheme"},{header:"Description",key:"description"}]},x={title:"Other Variables",columns:[{header:"Variable",key:"variable"},{header:"Default Value",key:"defaultValue"},{header:"Description",key:"description"}]},y=()=>{let e=(()=>{let e=p.filter(e=>g.includes(e.category)),t=[],a=null;return e.forEach((e,r)=>{let n=(e=>e.startsWith("var(")&&e.includes("--calendar-primary")?"#009a17":e)(e.lightTheme),s=(e=>e.startsWith("var(")&&e.includes("--calendar-primary")?"#16a34a":e)(e.darkTheme),o=(e=>!(!e||e.startsWith("var("))&&(!!(/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/.test(e)||/^(rgb|rgba|hsl|hsla)\(/.test(e))||!!["transparent","currentColor"].includes(e.toLowerCase())))(n);a!==e.category&&(t.push({variable:e,index:t.length,isCategoryHeader:!0,categoryLabel:h[e.category]}),a=e.category),t.push({variable:e,index:t.length,isCategoryHeader:!1,lightColor:n,darkColor:s,isColor:o})}),t})(),t=(()=>{let e=p.filter(e=>!g.includes(e.category)),t=[],a=null;return e.forEach((e,r)=>{a!==e.category&&(t.push({variable:e,index:t.length,isCategoryHeader:!0,categoryLabel:h[e.category]}),a=e.category),t.push({variable:e,index:t.length,isCategoryHeader:!1})}),t})();return(0,r.jsxs)("div",{children:[(0,r.jsx)("h3",{className:"text-lg font-semibold text-gray-900 dark:text-white mb-4",children:"Available CSS Variables"}),(0,r.jsxs)("div",{className:"mb-8",children:[(0,r.jsx)("h4",{className:"text-md font-semibold text-gray-900 dark:text-white mb-3",children:u.title}),(0,r.jsx)("div",{className:"overflow-x-auto",children:(0,r.jsxs)("table",{className:"min-w-full divide-y divide-border border border-border rounded-lg",children:[(0,r.jsx)("thead",{className:"bg-bg-tertiary",children:(0,r.jsx)("tr",{children:u.columns.map((e,t)=>(0,r.jsx)("th",{className:"px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider",children:e.header},t))})}),(0,r.jsx)("tbody",{className:"bg-bg-secondary divide-y divide-border",children:e.map(e=>{if(e.isCategoryHeader)return(0,r.jsx)("tr",{className:"bg-gray-100 dark:bg-gray-800",children:(0,r.jsx)("td",{colSpan:4,className:"px-6 py-3 text-base font-semibold text-gray-900 dark:text-white uppercase tracking-wider border-t border-b border-gray-300 dark:border-gray-600 text-center",children:e.categoryLabel})},`header-${e.index}`);let t=e.index%2==0;return(0,r.jsxs)("tr",{className:t?"":"bg-bg-tertiary",children:[(0,r.jsx)("td",{className:"px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white",children:(0,r.jsx)("code",{children:e.variable.name})}),(0,r.jsx)("td",{className:"px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300",children:(0,r.jsxs)("div",{className:"flex items-center gap-2",children:[(0,r.jsx)("code",{children:e.variable.lightTheme}),e.isColor&&e.lightColor&&(0,r.jsx)("div",{className:"w-6 h-6 rounded border border-border",style:{backgroundColor:e.lightColor}})]})}),(0,r.jsx)("td",{className:"px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300",children:(0,r.jsxs)("div",{className:"flex items-center gap-2",children:[(0,r.jsx)("code",{children:e.variable.darkTheme}),e.isColor&&e.darkColor&&(0,r.jsx)("div",{className:"w-6 h-6 rounded border border-border",style:{backgroundColor:e.darkColor}})]})}),(0,r.jsx)("td",{className:"px-6 py-4 text-sm text-gray-700 dark:text-gray-300",children:e.variable.description})]},e.variable.name)})})]})})]}),(0,r.jsxs)("div",{children:[(0,r.jsx)("h4",{className:"text-md font-semibold text-gray-900 dark:text-white mb-3",children:x.title}),(0,r.jsx)("div",{className:"overflow-x-auto",children:(0,r.jsxs)("table",{className:"min-w-full divide-y divide-border border border-border rounded-lg",children:[(0,r.jsx)("thead",{className:"bg-bg-tertiary",children:(0,r.jsx)("tr",{children:x.columns.map((e,t)=>(0,r.jsx)("th",{className:"px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider",children:e.header},t))})}),(0,r.jsx)("tbody",{className:"bg-bg-secondary divide-y divide-border",children:t.map(e=>{if(e.isCategoryHeader)return(0,r.jsx)("tr",{className:"bg-gray-100 dark:bg-gray-800",children:(0,r.jsx)("td",{colSpan:3,className:"px-6 py-3 text-base font-semibold text-gray-900 dark:text-white uppercase tracking-wider border-t border-b border-gray-300 dark:border-gray-600 text-center",children:e.categoryLabel})},`header-${e.index}`);let t=e.index%2==0,a="shadows"===e.variable.category;return(0,r.jsxs)("tr",{className:t?"":"bg-bg-tertiary",children:[(0,r.jsx)("td",{className:"px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white",children:(0,r.jsx)("code",{children:e.variable.name})}),(0,r.jsx)("td",{className:`px-6 py-4 whitespace-nowrap ${a?"text-xs":"text-sm"} text-gray-700 dark:text-gray-300`,children:(0,r.jsx)("code",{children:e.variable.lightTheme})}),(0,r.jsx)("td",{className:"px-6 py-4 text-sm text-gray-700 dark:text-gray-300",children:e.variable.description})]},e.variable.name)})})]})})]})]})};var b=a(5648),f=a(62327);let C={"Custom Trigger Elements":{CustomButtonTrigger:{title:"Custom Button Trigger",description:"Calendar modal triggered by a custom styled button",component:"DtPicker",props:{triggerElement:(0,r.jsx)("button",{style:{padding:"10px 20px",backgroundColor:"#007bff",color:"white",border:"none",borderRadius:"4px",cursor:"pointer",fontSize:"16px"},children:"\uD83D\uDCC5 Pick Date"}),placeholder:"Select a date..."},wrapper:"calendar-container",customCode:`import { DtPicker } from 'react-calendar-datetime-picker'
import React, { useState } from 'react'

function App() {
  const [date, setDate] = useState(null)

  return (
    <DtPicker
      triggerElement={
        <button
          style={{
            padding: '10px 20px',
            backgroundColor: '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '16px'
          }}
        >
          📅 Pick Date
        </button>
      }
      placeholder="Select a date..."
      onChange={setDate}
    />
  )
}`},CustomDivTrigger:{title:"Custom Div with Icon",description:"Calendar triggered by a beautifully styled div element with icon and gradient",component:"DtPicker",props:{triggerElement:(0,r.jsxs)("div",{style:{padding:"14px 20px",background:"linear-gradient(135deg, #667eea 0%, #764ba2 100%)",borderRadius:"12px",cursor:"pointer",display:"flex",alignItems:"center",gap:"12px",minWidth:"240px",boxShadow:"0 4px 15px rgba(102, 126, 234, 0.4)",transition:"all 0.3s ease",color:"white",fontWeight:"500"},onMouseEnter:e=>{e.currentTarget.style.transform="translateY(-2px)",e.currentTarget.style.boxShadow="0 6px 20px rgba(102, 126, 234, 0.5)"},onMouseLeave:e=>{e.currentTarget.style.transform="translateY(0)",e.currentTarget.style.boxShadow="0 4px 15px rgba(102, 126, 234, 0.4)"},children:[(0,r.jsx)("span",{style:{fontSize:"20px",filter:"drop-shadow(0 2px 4px rgba(0,0,0,0.2))"},children:"\uD83D\uDCC5"}),(0,r.jsx)("span",{style:{flex:1},children:"Select Date"}),(0,r.jsx)("span",{style:{fontSize:"12px",opacity:.9},children:"▼"})]})},wrapper:"calendar-container",customCode:`import { DtPicker } from 'react-calendar-datetime-picker'
import React, { useState } from 'react'

function App() {
  const [date, setDate] = useState(null)

  return (
    <DtPicker
      triggerElement={
        <div
          style={{
            padding: '14px 20px',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            borderRadius: '12px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            minWidth: '240px',
            boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)',
            transition: 'all 0.3s ease',
            color: 'white',
            fontWeight: '500'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-2px)'
            e.currentTarget.style.boxShadow = '0 6px 20px rgba(102, 126, 234, 0.5)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)'
            e.currentTarget.style.boxShadow = '0 4px 15px rgba(102, 126, 234, 0.4)'
          }}
        >
          <span style={{ fontSize: '20px' }}>📅</span>
          <span style={{ flex: 1 }}>Select Date</span>
          <span style={{ fontSize: '12px', opacity: 0.9 }}>▼</span>
        </div>
      }
      onChange={setDate}
    />
  )
}`},CustomStyledInput:{title:"Custom Styled Input",description:"Calendar triggered by a custom styled input field that displays the selected date",component:"DtPicker",props:{},wrapper:"calendar-container",customComponent:function({onChange:e,...t}){let{theme:a}=(0,m.D)(),[n,o]=(0,s.useState)(null);return(0,r.jsx)(f.xr,{...t,type:t.type||"single",dark:void 0!==t.dark?t.dark:"dark"===a,calendarSystem:t.calendarSystem,onChange:t=>{o(t),e?.(t)},triggerElement:(0,r.jsx)("input",{type:"text",placeholder:"Select a date...",value:n?(0,f.LJ)(n,"/"):"",readOnly:!0,style:{padding:"12px 16px",border:"2px solid #28a745",borderRadius:"20px",fontSize:"16px",width:"280px",outline:"none",backgroundColor:"#f8fff9",color:"#155724",fontWeight:"500",transition:"all 0.2s ease"}})})},customComponentProps:{calendarSystem:"gregorian"},customCode:`import { DtPicker, dayToString } from 'react-calendar-datetime-picker'
import React, { useState } from 'react'

function App() {
  const [date, setDate] = useState(null)

  return (
    <DtPicker
      calendarSystem="gregorian"
      onChange={setDate}
      triggerElement={
        <input
          type="text"
          placeholder="Select a date..."
          value={date ? dayToString(date, '/') : ''}
          readOnly
          style={{
            padding: '12px 16px',
            border: '2px solid #28a745',
            borderRadius: '20px',
            fontSize: '16px',
            width: '280px',
            outline: 'none',
            backgroundColor: '#f8fff9',
            color: '#155724',
            fontWeight: '500'
          }}
        />
      }
    />
  )
}`,resultValueGetter:()=>null},InputWithIconTrigger:{title:"Input with Icon Trigger",description:"Calendar triggered by clicking an icon button. Users can type dates directly in the input field, and valid dates are automatically parsed and used as the initial value.",component:"DtPicker",props:{},wrapper:"calendar-container",customComponent:function({onChange:e,...t}){let{theme:a}=(0,m.D)(),[n,o]=(0,s.useState)(null),[i,l]=(0,s.useState)(""),d=(0,s.useCallback)(t=>{let a=t.target.value;l(a);let r=(0,f.rw)(a,"gregorian");r.success&&r.data&&(o(r.data),e?.(r.data))},[e]),c=(0,s.useCallback)((t,a,r)=>{o(t),l(r||""),e?.(t)},[e]),p=i?(0,f.rw)(i,"gregorian"):null,h=p?.success??null,g=p?.success===!1?p.error?.message:null;return(0,r.jsx)("div",{style:{display:"flex",flexDirection:"column",gap:"8px",width:"100%",maxWidth:"300px"},children:(0,r.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:"8px",width:"100%"},children:[(0,r.jsxs)("div",{style:{flex:1,display:"flex",flexDirection:"column",minWidth:0},children:[(0,r.jsx)("input",{type:"text",placeholder:"Type date (YYYY/MM/DD) or click icon",value:i,onChange:d,style:{width:"100%",minWidth:0,padding:"10px 12px",border:"2px solid",borderRadius:"6px",fontSize:"14px",outline:"none",backgroundColor:"dark"===a?"#374151":"#ffffff",color:"dark"===a?"#f9fafb":"#111827",transition:"border-color 0.2s ease",borderColor:!0===h?"#10b981":!1===h?"#ef4444":"dark"===a?"#4b5563":"#d1d5db"}}),g&&(0,r.jsx)("div",{style:{marginTop:"4px",fontSize:"12px",color:"#ef4444",paddingLeft:"4px"},children:g})]}),(0,r.jsx)("div",{style:{flexShrink:0},children:(0,r.jsx)(f.xr,{...t,type:t.type||"single",dark:void 0!==t.dark?t.dark:"dark"===a,calendarSystem:"gregorian",initValue:n,onChange:c,triggerElement:(0,r.jsx)("button",{type:"button",style:{padding:"10px",border:"none",borderRadius:"6px",backgroundColor:"#3b82f6",color:"white",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",fontSize:"18px",transition:"background-color 0.2s ease",minWidth:"40px",height:"40px",flexShrink:0},onMouseEnter:e=>{e.currentTarget.style.backgroundColor="#2563eb"},onMouseLeave:e=>{e.currentTarget.style.backgroundColor="#3b82f6"},"aria-label":"Open calendar",children:"\uD83D\uDCC5"})})})]})})},customCode:`import { DtPicker, parseAndValidateDate } from 'react-calendar-datetime-picker'
import React, { useState, useCallback } from 'react'
import type { Day } from 'react-calendar-datetime-picker'

function InputWithIconTrigger({ onChange, ...props }) {
  const [selectedDate, setSelectedDate] = useState<Day | null>(null)
  const [inputValue, setInputValue] = useState<string>('')

  // Check if input value is valid and get validation result
  const validationResult = inputValue
    ? parseAndValidateDate(inputValue, 'gregorian')
    : null
  const isValid = validationResult?.success ?? null
  const errorMessage = validationResult?.success === false ? validationResult.error?.message : null

  // Handle input change - parse and validate
  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value
      setInputValue(value)

      // Parse and validate the date string
      const validation = parseAndValidateDate(value, 'gregorian')
      if (validation.success && validation.data) {
        setSelectedDate(validation.data)
        onChange?.(validation.data)
      }
    },
    [onChange]
  )

  // Handle calendar selection
  const handleCalendarChange = useCallback(
    (date: Day | null, _jsDate: Date | null, formattedString: string | null) => {
      setSelectedDate(date)
      setInputValue(formattedString || '')
      onChange?.(date) //or _jsDate
    },
    [onChange]
  )

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', width: '100%', maxWidth: '300px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', width: '100%' }}>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          <input
            type="text"
            placeholder="Type date (YYYY/MM/DD) or click icon"
            value={inputValue}
            onChange={handleInputChange}
            style={{
              width: '100%',
              minWidth: 0,
              padding: '10px 12px',
              border: '2px solid',
              borderRadius: '6px',
              fontSize: '14px',
              outline: 'none',
              backgroundColor: '#ffffff',
              color: '#111827',
              borderColor: isValid === true ? '#10b981' : isValid === false ? '#ef4444' : '#d1d5db'
            }}
          />
          {errorMessage && (
            <div style={{ marginTop: '4px', fontSize: '12px', color: '#ef4444', paddingLeft: '4px' }}>
              {errorMessage}
            </div>
          )}
        </div>
        <div style={{ flexShrink: 0 }}>
          <DtPicker
            calendarSystem="gregorian"
            initValue={selectedDate}
            onChange={handleCalendarChange}
            triggerElement={
              <button
                type="button"
                style={{
                  padding: '10px',
                  border: 'none',
                  borderRadius: '6px',
                  backgroundColor: '#3b82f6',
                  color: 'white',
                  cursor: 'pointer',
                  fontSize: '18px',
                  minWidth: '40px',
                  height: '40px',
                  flexShrink: 0
                }}
                aria-label="Open calendar"
              >
                📅
              </button>
            }
          />
        </div>
      </div>
    </div>
  )
}`,featureList:{title:"Key Points",items:["• <strong>Editable Input:</strong> Users can type dates directly in the input field",'• <strong>Automatic Parsing:</strong> Uses <code><a href="/react-calendar-datetime-picker/v2/utilities/#parseandvalidatedate" class="text-blue-600 dark:text-blue-400 hover:underline">parseAndValidateDate</a></code> to parse and validate date strings in one step',"• <strong>Date Validation:</strong> Validates dates in three steps: 1) Parses the date string format, 2) Checks if the year is within the calendar's year range (Gregorian: 1900 to current year + 30, Jalali: 1300 to current year + 30), 3) Validates the date structure (month and day validity)","• <strong>Year Range Validation:</strong> Dates with years outside the calendar's supported range will return an error with code <code>YEAR_OUT_OF_RANGE</code>","• <strong>Icon Trigger:</strong> Clicking the icon opens the calendar modal","• <strong>Visual Feedback:</strong> Input border color changes based on date validity (green for valid, red for invalid)","• <strong>Two-way Binding:</strong> Dates selected from calendar update the input, and typed dates update the calendar",'• <strong>Flexible Input:</strong> Accepts date strings in formats: "2024/12/25", "2024-12-25", "2024.12.25"'],variant:"info"}},ReactHookFormIntegration:{title:"React Hook Form Integration",description:"Integrate DtPicker with React Hook Form using the Controller component. The custom trigger element displays the selected date value.",component:"DtPicker",props:{},wrapper:"calendar-container",customComponent:function(){let{theme:e}=(0,m.D)(),{control:t,handleSubmit:a,watch:n}=(0,b.mN)({defaultValues:{birthDate:null}});return n("birthDate"),(0,r.jsxs)("form",{onSubmit:a(e=>{console.log("Form submitted:",e),alert(`Form submitted with date: ${e.birthDate?(0,f.LJ)(e.birthDate,"/"):"No date selected"}`)}),className:"space-y-4",children:[(0,r.jsxs)("div",{children:[(0,r.jsx)("label",{className:"block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2",children:"Birth Date"}),(0,r.jsx)(b.xI,{name:"birthDate",control:t,render:({field:t})=>(0,r.jsx)(f.xr,{type:"single",calendarSystem:"gregorian",initValue:t.value,dark:"dark"===e,onChange:e=>{t.onChange(e),t.onBlur()},triggerElement:(0,r.jsx)("input",{type:"text",placeholder:"Select your birth date...",value:t.value?(0,f.LJ)(t.value,"/"):"",readOnly:!0,style:{padding:"12px 16px",border:"2px solid #6366f1",borderRadius:"8px",fontSize:"16px",width:"100%",outline:"none",backgroundColor:"#f8f9ff",color:"#1e1b4b",fontWeight:"500"}})})})]}),(0,r.jsx)("button",{type:"submit",className:"px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors",children:"Submit Form"})]})},customCode:`import { DtPicker, dayToString } from 'react-calendar-datetime-picker'
import { useForm, Controller } from 'react-hook-form'
import React from 'react'

function App() {
  const { control, handleSubmit } = useForm({
    defaultValues: {
      birthDate: null
    }
  })

  const onSubmit = (data) => {
    console.log('Form data:', data)
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Controller
        name="birthDate"
        control={control}
        render={({ field }) => (
          <DtPicker
            calendarSystem="gregorian"
            initValue={field.value}
            onChange={(date) => {
              field.onChange(date)
              field.onBlur() // Trigger validation on change
            }}
            triggerElement={
              <input
                type="text"
                placeholder="Select your birth date..."
                value={field.value ? dayToString(field.value, '/') : ''}
                readOnly
                style={{
                  padding: '12px 16px',
                  border: '2px solid #6366f1',
                  borderRadius: '8px',
                  fontSize: '16px',
                  width: '100%',
                  outline: 'none',
                  backgroundColor: '#f8f9ff',
                  color: '#1e1b4b',
                  fontWeight: '500'
                }}
              />
            }
          />
        )}
      />
      <button type="submit">Submit</button>
    </form>
  )
}`,featureList:{title:"Key Points",items:["• Use <code>Controller</code> to integrate with React Hook Form","• Use <code>field.value</code> to get the current form value (no need for <code>watch</code>)","• Pass <code>initValue={field.value}</code> to make DtPicker a controlled component","• Call <code>field.onChange</code> and <code>field.onBlur</code> for proper form validation","• Format the date using <code>dayToString</code> in the input value"],variant:"info"}},BasicButtonTrigger:{title:"Basic Button Trigger",description:"Simple button trigger example",component:"DtPicker",props:{},codeOnly:!0,customCode:`import { useState } from 'react'
import { DtPicker } from 'react-calendar-datetime-picker'

function App() {
  const [date, setDate] = useState(null)

  return (
    <DtPicker
      triggerElement={
        <button
          style={{
            padding: '10px 20px',
            backgroundColor: '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          📅 Select Date
        </button>
      }
      onChange={setDate}
    />
  )
}`},FormIntegration:{title:"Form Integration",description:"React Hook Form Integration code example",component:"DtPicker",props:{},codeOnly:!0,customCode:`// React Hook Form Integration
import { Controller } from 'react-hook-form'

<Controller
  name="birthDate"
  control={control}
  render={({ field }) => (
    <DtPicker
      {...field}
      triggerElement={
        <input
          placeholder="Birth date"
          style={{
            padding: '8px',
            border: '1px solid #ccc',
            borderRadius: '4px'
          }}
        />
      }
    />
  )}
/>`}},Themes:{LightTheme:{title:"Light Theme",description:"Calendar with light theme (default)",component:"DtCalendar",props:{dark:!1,showWeekend:!0,todayBtn:!0},wrapper:"calendar-container"},DarkTheme:{title:"Dark Theme",description:"Calendar with dark theme enabled using the dark prop",component:"DtCalendar",props:{dark:!0,showWeekend:!0,todayBtn:!0},wrapper:"calendar-container"}},"Custom Icons":{CustomIcons:{title:"Custom Icons",description:"DtPicker with custom navigation icons and custom calendar trigger icon. Note: The calendar icon customization only works for DtPicker, not DtCalendar.",component:"DtPicker",props:{customization:{icons:{previous:({className:e})=>(0,r.jsx)("svg",{className:e,width:"20",height:"20",viewBox:"0 0 20 20",fill:"none",xmlns:"http://www.w3.org/2000/svg",children:(0,r.jsx)("path",{d:"M13 15L8 10L13 5M7 15L2 10L7 5",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round"})}),next:({className:e})=>(0,r.jsx)("svg",{className:e,width:"20",height:"20",viewBox:"0 0 20 20",fill:"none",xmlns:"http://www.w3.org/2000/svg",children:(0,r.jsx)("path",{d:"M7 15L12 10L7 5M13 15L18 10L13 5",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round"})}),calendar:({className:e})=>(0,r.jsx)("svg",{className:e,width:"18",height:"18",viewBox:"0 0 18 18",fill:"none",xmlns:"http://www.w3.org/2000/svg",children:(0,r.jsx)("path",{d:"M9 1l2.5 5h5.5l-4.5 3.5 1.5 5L9 12l-4.5 2.5 1.5-5L2 6h5.5L9 1z",fill:"currentColor",stroke:"currentColor",strokeWidth:"0.5"})})}},placeholder:"Select date",showWeekend:!0,todayBtn:!0},wrapper:"calendar-container",customCode:`import { useState } from 'react'
import { DtPicker } from 'react-calendar-datetime-picker'

// Custom navigation icons (for both DtCalendar and DtPicker)
const CustomPrevIcon = ({ className }) => (
  <svg className={className} viewBox="0 0 20 20" fill="currentColor">
    <path d="M10 5L5 10L10 15M15 5L10 10L15 15" />
  </svg>
)

const CustomNextIcon = ({ className }) => (
  <svg className={className} viewBox="0 0 20 20" fill="currentColor">
    <path d="M10 5L15 10L10 15M5 5L10 10L5 15" />
  </svg>
)

const CustomCalendarIcon = ({ className }) => (
  <svg
    className={className}
    width="18"
    height="18"
    viewBox="0 0 18 18"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M9 1l2.5 5h5.5l-4.5 3.5 1.5 5L9 12l-4.5 2.5 1.5-5L2 6h5.5L9 1z"
      fill="currentColor"
      stroke="currentColor"
      strokeWidth="0.5"
    />
  </svg>
)

function App() {
  const [date, setDate] = useState(null)
  
  return (
    <DtPicker
      onChange={setDate}
      placeholder="Select date"
      customization={{
        icons: {
          previous: CustomPrevIcon,
          next: CustomNextIcon,
          calendar: CustomCalendarIcon
        }
      }}
    />
  )
}`}},"CSS Variables":{BlueExample:{title:"Blue Example",description:"Custom blue theme using CSS variables with calenderModalClass prop",component:"DtCalendar",props:{dark:!1,showWeekend:!0,todayBtn:!0,calenderModalClass:"calendar-blue-theme"},wrapper:"calendar-container",customCode:`import { DtCalendar } from 'react-calendar-datetime-picker'
import React, { useState } from 'react'

function App() {
  const [date, setDate] = useState(null)

  return (
    <DtCalendar
      showWeekend={true}
      todayBtn={true}
      calenderModalClass="calendar-blue-theme"
      onChange={setDate}
    />
  )
}`,cssCode:`/* styles.css */
.calendar-blue-theme {
  --calendar-bg: #eff6ff;
  --calendar-text: #1e40af;
  --calendar-text-light: #1e40af;
  --calendar-border: #3b82f6;
  --calendar-bg-hover: #dbeafe;
  --calendar-selected-day: #2563eb;
  --calendar-today: #1d4ed8;
  --calendar-bg-disabled: #9ca3af;
  --calendar-text-disabled: #9ca3af;
  --calendar-border-focus: #2563eb;
  --calendar-primary: #2563eb;
  --calendar-header-bg: #2563eb;
}`},BrownExample:{title:"Brown Example",description:"Custom brown dark theme using CSS variables with calenderModalClass prop",component:"DtCalendar",props:{dark:!0,showWeekend:!0,todayBtn:!0,calenderModalClass:"calendar-dark-custom-theme"},wrapper:"calendar-container",customCode:`import { DtCalendar } from 'react-calendar-datetime-picker'
import React, { useState } from 'react'

function App() {
  const [date, setDate] = useState(null)

  return (
    <DtCalendar
      dark={true}
      showWeekend={true}
      todayBtn={true}
      calenderModalClass="calendar-dark-custom-theme"
      onChange={setDate}
    />
  )
}`,cssCode:`/* styles.css */
.react-calendar-datetime-picker.calendar-dark-custom-theme[data-theme='dark'],
.calendar-dark-custom-theme[data-theme='dark'] {
  /* Override only background colors - primary colors remain default dark theme green */
  /* Using warmer dark brown tones - visually very distinct from default cool gray (#1f2937) */
  --calendar-bg: #2c1810;
  --calendar-bg-hover: #3d2418;
  --calendar-bg-selected: #2c1810;
  --calendar-header-bg: #2c1810;
  --calendar-border: #4a2e1f;
}`},SmallerCalendarExample:{title:"Smaller Calendar Example",description:"Make the calendar grid smaller by reducing the cell size. Header and footer remain unchanged.",component:"DtCalendar",props:{showWeekend:!0,todayBtn:!0,calenderModalClass:"calendar-small-size"},wrapper:"calendar-container",customCode:`import { DtCalendar } from 'react-calendar-datetime-picker'
import React, { useState } from 'react'

function App() {
  const [date, setDate] = useState(null)

  return (
    <DtCalendar
      showWeekend={true}
      todayBtn={true}
      calenderModalClass="calendar-small-size"
      onChange={setDate}
    />
  )
}`,cssCode:`/* styles.css */
.calendar-small-size {
  /* Smaller grid cells - calendar width = 35px * 7 = 245px */
  --calendar-cell-size: 35px;
  --calendar-month-view-font-size: 12px;
  --calendar-month-view-font-size-selected: 16px;
  --calendar-year-view-font-size: 12px;
  --calendar-year-view-font-size-selected: 16px;
}`},LargerCalendarExample:{title:"Larger Calendar Example",description:"Make the calendar grid larger by increasing the cell size. Header and footer remain unchanged.",component:"DtCalendar",props:{showWeekend:!0,todayBtn:!0,calenderModalClass:"calendar-large-size"},wrapper:"calendar-container",customCode:`import { DtCalendar } from 'react-calendar-datetime-picker'
import React, { useState } from 'react'

function App() {
  const [date, setDate] = useState(null)

  return (
    <DtCalendar
      showWeekend={true}
      todayBtn={true}
      calenderModalClass="calendar-large-size"
      onChange={setDate}
    />
  )
}`,cssCode:`/* styles.css */
.calendar-large-size {
  /* Larger grid cells - calendar width = 50px * 7 = 350px */
  --calendar-cell-size: 50px;
  --calendar-cell-font-size: 16px;
  --calendar-cell-font-size-selected: 20px;
}`}},"Year List Style":{GridLayout:{title:"Grid Layout (Default)",description:"Year selection view displayed in a grid layout. This is the default style.",component:"DtCalendar",props:{yearListStyle:"grid",showWeekend:!0,todayBtn:!0},wrapper:"calendar-container",customCode:`import { DtCalendar } from 'react-calendar-datetime-picker'
import React, { useState } from 'react'

function App() {
  const [date, setDate] = useState(null)

  return (
    <DtCalendar
      yearListStyle="grid"
      showWeekend={true}
      todayBtn={true}
      onChange={setDate}
    />
  )
}`},ListLayout:{title:"List Layout",description:"Year selection view displayed in a vertical list layout. Useful for better scrolling on mobile devices or when you prefer a more compact vertical layout.",component:"DtCalendar",props:{yearListStyle:"list",showWeekend:!0,todayBtn:!0},wrapper:"calendar-container",customCode:`import { DtCalendar } from 'react-calendar-datetime-picker'
import React, { useState } from 'react'

function App() {
  const [date, setDate] = useState(null)

  return (
    <DtCalendar
      yearListStyle="list"
      showWeekend={true}
      todayBtn={true}
      onChange={setDate}
    />
  )
}`}}},k={"Custom Trigger Elements":{intro:"Bind the calendar modal to any HTML element instead of just input fields. Use the `triggerElement` prop to create custom-styled triggers like buttons, divs, or any interactive element. When provided, the default input field will not be rendered.",typeDefinitions:["triggerElement?: ReactNode"],details:[{title:"Props:",content:`• triggerElement - Accepts any React node (button, div, input, etc.). When provided, replaces the default input field. The element will trigger the calendar modal when clicked.`}]},Themes:{intro:"The calendar supports light and dark themes, as well as custom themes using CSS variables. The `dark` prop enables the dark theme for both DtPicker and DtCalendar components.",typeDefinitions:["dark?: boolean"],details:[{title:"Props:",content:`• dark - When set to \`true\`, enables the dark theme. Default is \`false\` (light theme).`}]},"CSS Variables":{intro:"The easiest way to customize the calendar appearance is by overriding CSS variables. Apply custom variables using the `calenderModalClass` prop. This class is applied to the calendar component, allowing you to override any CSS variable.",typeDefinitions:["calenderModalClass?: string"],details:[{title:"Props:",content:`• calenderModalClass - A CSS class name that will be applied to the calendar component. Use this class to override CSS variables for colors, spacing, fonts, and more.`}]},"Custom CSS Classes":{intro:"Override specific calendar elements using the `customization` prop with the `classes` property. This allows you to add custom CSS classes to specific calendar components.",typeDefinitions:[`interface CalendarClasses {
  header?: string
  days?: string
  months?: string
  years?: string
}

customization?: {
  classes?: CalendarClasses
}`],details:[{title:"Properties:",content:`• header - Custom CSS class for the calendar header
• days - Custom CSS class for the days grid container
• months - Custom CSS class for the months selection view
• years - Custom CSS class for the years selection view`}],codeExample:`<DtCalendar
  calenderModalClass="my-custom-calendar"
  // ... other props
/>`,cssClasses:{calendarStructure:[{class:".react-calendar-datetime-picker",description:"Root container"},{class:".calendar-header",description:"Header section"},{class:".calendar-days-grid",description:"Days grid container"},{class:".calendar-months-view",description:"Months selection view"},{class:".calendar-years-view",description:"Years selection view"}],interactiveElements:[{class:".calendar-day",description:"Individual day cells"},{class:".calendar-day--selected",description:"Selected days"},{class:".calendar-day--today",description:"Today's date"},{class:".calendar-day--disabled",description:"Disabled days"},{class:".calendar-nav-button",description:"Navigation buttons"}]}},"Custom Icons":{intro:"Customize navigation icons using the `customization` prop with the `icons` property. Replace the default chevron icons with your own React components. For DtPicker, you can also customize the calendar trigger icon.",typeDefinitions:[`interface CalendarIcons {
  next?: React.ComponentType<{ className?: string }>
  previous?: React.ComponentType<{ className?: string }>
  calendar?: React.ComponentType<{ className?: string }>
}

customization?: {
  icons?: CalendarIcons
}`],details:[{title:"Properties:",content:`• next - React component for the next month navigation button. Receives a \`className\` prop.
• previous - React component for the previous month navigation button. Receives a \`className\` prop.
• calendar - React component for the calendar trigger icon in DtPicker (only works for DtPicker, not DtCalendar). Receives a \`className\` prop.`}]},Internationalization:{intro:"Full internationalization support with locale-based translations, RTL support, and customizable text.",details:[{title:"Supported Locales:",content:`• English (en) - Default - Latin numbers, Left-to-right (LTR), English month/weekday names
• Persian/Farsi (fa) - Persian numbers, Right-to-left (RTL), Persian month/weekday names
• German (de) - Latin numbers, Left-to-right (LTR), German month/weekday names
• Spanish (es) - Latin numbers, Left-to-right (LTR), Spanish month/weekday names
• French (fr) - Latin numbers, Left-to-right (LTR), French month/weekday names
• Korean (ko) - Latin numbers, Left-to-right (LTR), Korean month/weekday names`},{title:"Custom Translations:",content:"Override any text in the calendar using the `translations` property in customization."},{title:"RTL Support:",content:'Automatic right-to-left layout support for RTL languages. RTL support is tied to the `locale` prop, not the calendar system. Currently, the `fa` (Persian) locale is the only locale that provides RTL support, even when used with the Gregorian calendar system (`calendarSystem="ge"`).'}],supportedLocales:{description:"The calendar supports multiple locales out of the box:",locales:[{name:"English (en) - Default",features:["Latin numbers","Left-to-right (LTR)","English month/weekday names"]},{name:"Persian/Farsi (fa)",features:["Persian numbers","Right-to-left (RTL)","Persian month/weekday names"]},{name:"German (de)",features:["Latin numbers","Left-to-right (LTR)","German month/weekday names"]},{name:"Spanish (es)",features:["Latin numbers","Left-to-right (LTR)","Spanish month/weekday names"]},{name:"French (fr)",features:["Latin numbers","Left-to-right (LTR)","French month/weekday names"]},{name:"Korean (ko)",features:["Latin numbers","Left-to-right (LTR)","Korean month/weekday names"]}],codeExample:`// Basic locale usage
<DtPicker locale="fa" onChange={setDate} />

// German locale
<DtCalendar locale="de" onChange={setDate} />

// French locale
<DtPicker locale="fr" onChange={setDate} />

// Korean locale
<DtPicker locale="ko" onChange={setDate} />`},customTranslations:{description:"Override any text in the calendar using the `translations` property in customization.",interfaceCode:`export interface CalendarTranslations {
  /** Month names (12 elements, index 0-11 for months 1-12) */
  months: string[]

  /** Weekday names (7 elements, starting from first day of week) */
  weekdays: string[]

  /** Text direction */
  direction: 'ltr' | 'rtl'

  /** Number system */
  numbers: 'latin' | 'persian'

  /** Common labels */
  labels: {
    /** Today button text */
    today: string
    /** Clear button text - aria-label (ACCESSIBILITY ONLY) - DtPicker only */
    clear: string
    /** Cancel button text */
    cancel: string
    /** OK/Confirm button text */
    ok: string
    /** Next month button title */
    nextMonth: string
    /** Previous month button title */
    previousMonth: string
    /** Month selection view label */
    selectMonth: string
    /** Year selection view label */
    selectYear: string
    /** Time selector from label (for ranges) */
    from: string
    /** Time selector to label (for ranges) */
    to: string
    /** AM indicator */
    am: string
    /** PM indicator */
    pm: string
  }

  /** Preset range labels */
  presetRanges: {
    yesterday: string
    last7days: string
    last30days: string
    thisMonth: string
    lastMonth: string
  }
}`,exampleCode:`// Complete custom translations example
<DtPicker
  locale="en"
  customization={{
    translations: {
      months: [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
      ],
      weekdays: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      direction: 'ltr',
      numbers: 'latin',
      labels: {
        today: 'Today',
        clear: 'Clear',
        cancel: 'Cancel',
        ok: 'OK',
        nextMonth: 'Next',
        previousMonth: 'Previous',
        selectMonth: 'Select month',
        selectYear: 'Select year',
        from: 'From',
        to: 'To',
        am: 'AM',
        pm: 'PM'
      },
      presetRanges: {
        yesterday: 'Yesterday',
        last7days: 'Last 7 days',
        last30days: 'Last 30 days',
        thisMonth: 'This month',
        lastMonth: 'Last month'
      }
    }
  }}
  onChange={setDate}
/>`},rtlSupport:{description:'Automatic right-to-left layout support for RTL languages. RTL support is tied to the `locale` prop, not the calendar system. Currently, the `fa` (Persian) locale is the only locale that provides RTL support, even when used with the Gregorian calendar system (`calendarSystem="ge"`).',features:["• Automatic text direction detection","• Persian/Arabic numerals in dates and times","• RTL calendar layout","• Localized month and weekday names","• RTL time picker interface"]}}},v=({config:e,exampleKey:t,category:a,resultValue:n,onResultValueChange:o})=>{let i=e=>e.toLowerCase().replace(/\s+/g,"-").replace(/[^a-z0-9-]/g,"");if(e.codeOnly)return(0,r.jsxs)("div",{children:[(0,r.jsx)("h4",{className:"font-medium text-gray-900 dark:text-white mb-2",children:e.title}),(0,r.jsx)(d.NG,{language:"tsx",code:e.customCode||""})]});if(e.customComponent){let l=e.customComponent,[c,m]=(0,s.useState)(null);return(0,r.jsxs)("section",{id:a?`${i(a)}-${i(t)}`:i(t),className:"mb-8",children:[(0,r.jsxs)("div",{className:"mb-6",children:[(0,r.jsx)(d.X3,{children:e.title}),e.description&&(0,r.jsx)("p",{className:"text-gray-700 dark:text-gray-300",children:e.description})]}),(0,r.jsxs)("div",{className:"grid grid-cols-1 lg:grid-cols-2 gap-8",children:[(0,r.jsxs)("div",{children:[(0,r.jsx)("h3",{className:"text-lg font-semibold text-gray-900 dark:text-white mb-4",children:"Component"}),(0,r.jsx)("div",{className:e.wrapper||"calendar-container",children:(0,r.jsx)(l,{...e.customComponentProps||{},onChange:e=>{m(e),o?.(e)}})}),e.featureList&&(0,r.jsx)("div",{className:"mt-4",children:(0,r.jsx)(d.hg,{title:e.featureList.title,items:e.featureList.items,variant:e.featureList.variant||"info"})})]}),(0,r.jsxs)("div",{children:[(0,r.jsx)("h3",{className:"text-lg font-semibold text-gray-900 dark:text-white mb-4",children:"Code"}),(0,r.jsx)(d.NG,{language:"tsx",code:e.customCode||"",className:"mb-4"}),e.cssCode&&(0,r.jsxs)(r.Fragment,{children:[(0,r.jsx)("h3",{className:"text-lg font-semibold text-gray-900 dark:text-white mb-4 mt-4",children:"CSS Styles"}),(0,r.jsx)(d.NG,{language:"css",code:e.cssCode,className:"mb-4"})]}),(null!==c||null!==n)&&(0,r.jsxs)("div",{className:"mt-4 p-4 bg-bg-tertiary rounded-lg",children:[(0,r.jsx)("h4",{className:"text-md font-semibold text-gray-900 dark:text-white mb-2",children:"Result"}),(0,r.jsxs)("p",{className:"text-sm text-gray-700 dark:text-gray-200",children:["Selected value:"," ",(0,r.jsx)("code",{className:"text-xs",children:JSON.stringify(c||n||null,null,2)})]})]})]})]})]})}return null};function w(){let{theme:e}=(0,m.D)(),[t,a]=(0,s.useState)(null),[p,h]=(0,s.useState)(null),[g,u]=(0,s.useState)(null),[x,b]=(0,s.useState)(null),[f,w]=(0,s.useState)(null);return(0,r.jsxs)("div",{className:"max-w-6xl mx-auto px-2 sm:px-6 py-12",children:[(0,r.jsxs)("div",{className:"prose prose-lg max-w-none mb-12",children:[(0,r.jsx)("h1",{children:"Customization"}),(0,r.jsx)("p",{children:"React Calendar DateTime Picker offers extensive customization options to match your application's design. You can customize themes, colors, icons, labels, and more."})]}),(0,r.jsxs)("div",{className:"space-y-12",children:[(0,r.jsxs)("section",{id:"custom-trigger-elements",className:"bg-bg-secondary rounded-lg border border-border p-8",children:[(0,r.jsxs)("div",{className:"mb-6",children:[(0,r.jsx)(d.X3,{children:"Custom Trigger Elements"}),(0,r.jsx)(c.k,{categoryName:"Custom Trigger Elements",source:"examples",examplesContent:k,internationalizationContent:{}})]}),(0,r.jsx)("div",{className:"space-y-6",children:Object.entries(C["Custom Trigger Elements"]||{}).map(([e,t])=>void 0!==t.customComponent||!0===t.codeOnly||void 0!==t.cssCode?t.codeOnly?null:(0,r.jsx)(v,{config:t,exampleKey:e,category:"Custom Trigger Elements",resultValue:"CustomStyledInput"===e?g:null,onResultValueChange:"CustomStyledInput"===e?u:void 0},e):(0,r.jsx)(l.ExampleRenderer,{config:t,exampleKey:e,category:"Custom Trigger Elements"},e))}),(0,r.jsxs)("div",{className:"mt-8",children:[(0,r.jsx)("h3",{className:"text-lg font-semibold text-gray-900 dark:text-white mb-4",children:"Usage Examples"}),(0,r.jsx)("div",{className:"grid grid-cols-1 md:grid-cols-2 gap-6",children:Object.entries(C["Custom Trigger Elements"]||{}).filter(([e,t])=>!0===t.codeOnly).map(([e,t])=>(0,r.jsx)(v,{config:t,exampleKey:e,category:"Custom Trigger Elements"},e))})]}),(0,r.jsx)("div",{className:"mt-6",children:(0,r.jsx)(d.hg,{title:"Key Benefits",items:["• <strong>Flexible Design:</strong> Use any HTML element as a trigger","• <strong>Backward Compatible:</strong> Default input behavior unchanged","• <strong>Accessible:</strong> Proper ARIA attributes and keyboard navigation","• <strong>Framework Integration:</strong> Works with React Hook Form, Formik, etc."],variant:"info"})})]}),(0,r.jsxs)("section",{id:"themes",className:"bg-bg-secondary rounded-lg border border-border p-8",children:[(0,r.jsxs)("div",{className:"mb-6",children:[(0,r.jsx)(d.X3,{children:"Themes"}),(0,r.jsx)(c.k,{categoryName:"Themes",source:"examples",examplesContent:k,internationalizationContent:{}})]}),(0,r.jsx)("div",{className:"space-y-6",children:Object.entries(C.Themes||{}).map(([e,t])=>(0,r.jsx)(l.ExampleRenderer,{config:t,exampleKey:e,category:"Themes"},e))})]}),(0,r.jsxs)("section",{id:"css-variables",className:"bg-bg-secondary rounded-lg border border-border p-8",children:[(0,r.jsxs)("div",{className:"mb-6",children:[(0,r.jsx)(d.X3,{children:"CSS Variables (Recommended)"}),(0,r.jsx)(c.k,{categoryName:"CSS Variables",source:"examples",examplesContent:k,internationalizationContent:{}})]}),(0,r.jsxs)("div",{className:"space-y-6",children:[(0,r.jsx)(y,{}),(0,r.jsxs)("div",{children:[(0,r.jsx)("h3",{className:"text-lg font-semibold text-gray-900 dark:text-white mb-4",children:"Using calenderModalClass Prop"}),(0,r.jsx)(d.w4,{variant:"tip",children:(0,r.jsxs)("p",{className:"text-sm text-gray-200",children:[(0,r.jsx)("strong",{children:"Tip:"})," This approach applies the class directly to the calendar component, making it cleaner and more direct."]})})]})]}),(0,r.jsx)("div",{className:"mt-8 space-y-6",children:Object.entries(C["CSS Variables"]||{}).map(([s,l])=>{let c=(e=>{switch(e){case"CustomStyledInput":return g;case"BlueExample":return t;case"BrownExample":return p;case"SmallerCalendarExample":return x;case"LargerCalendarExample":return f;default:return null}})(s),m="DtPicker"===l.component?o.x:i.$,u=["todayBtn","showWeekend","withTime","dark","clearBtn","showTimeInput","enlargeSelectedDay"],y={};return Object.keys(l.props||{}).forEach(e=>{u.includes(e)||(y[e]=l.props[e])}),u.forEach(e=>{Object.prototype.hasOwnProperty.call(l.props||{},e)&&(y[e]=l.props[e])}),y.type||(y.type="single"),Object.prototype.hasOwnProperty.call(l.props||{},"dark")||(y.dark="dark"===e),y.onChange=e=>{switch(s){case"BlueExample":a(e);break;case"BrownExample":h(e);break;case"SmallerCalendarExample":b(e);break;case"LargerCalendarExample":w(e)}},(0,r.jsxs)("section",{id:`css-variables-${s.toLowerCase()}`,className:"mb-8",children:[(0,r.jsxs)("div",{className:"mb-6",children:[(0,r.jsx)(d.X3,{children:l.title}),l.description&&(0,r.jsx)("p",{className:"text-gray-700 dark:text-gray-300",children:l.description})]}),(0,r.jsxs)("div",{className:"grid grid-cols-1 lg:grid-cols-2 gap-8",children:[(0,r.jsxs)("div",{children:[(0,r.jsx)("h3",{className:"text-lg font-semibold text-gray-900 dark:text-white mb-4",children:"Component"}),(0,r.jsx)("div",{className:l.wrapper||"calendar-container",children:(0,r.jsx)(n.Y,{children:(0,r.jsx)(m,{...y})})})]}),(0,r.jsxs)("div",{children:[l.cssCode&&(0,r.jsxs)(r.Fragment,{children:[(0,r.jsx)("h3",{className:"text-lg font-semibold text-gray-900 dark:text-white mb-4",children:"CSS Styles"}),(0,r.jsx)(d.NG,{language:"css",code:l.cssCode,className:"mb-4"})]}),(0,r.jsx)("h3",{className:"text-lg font-semibold text-gray-900 dark:text-white mb-4",children:"Code"}),(0,r.jsx)(d.NG,{language:"tsx",code:l.customCode||"",className:"mb-4"}),null!=c&&(0,r.jsxs)("div",{className:"mt-4 p-4 bg-bg-tertiary rounded-lg",children:[(0,r.jsx)("h4",{className:"text-md font-semibold text-gray-900 dark:text-white mb-2",children:"Result"}),(0,r.jsxs)("p",{className:"text-sm text-gray-700 dark:text-gray-200",children:["Selected value:"," ",(0,r.jsx)("code",{className:"text-xs",children:JSON.stringify(c,null,2)})]})]})]})]})]},s)})})]}),(0,r.jsxs)("section",{id:"year-list-style",className:"bg-bg-secondary rounded-lg border border-border p-8",children:[(0,r.jsxs)("div",{className:"mb-6",children:[(0,r.jsx)(d.X3,{children:"Year List Style"}),(0,r.jsx)("p",{className:"text-gray-700 dark:text-gray-300",children:"Control how the year selection view is displayed. Choose between a grid layout (default) or a vertical list layout."})]}),(0,r.jsx)("div",{className:"space-y-6",children:Object.entries(C["Year List Style"]||{}).map(([e,t])=>(0,r.jsx)(l.ExampleRenderer,{config:t,exampleKey:e,category:"Year List Style"},e))})]}),(0,r.jsxs)("section",{id:"custom-classes",className:"bg-bg-secondary rounded-lg border border-border p-8",children:[(0,r.jsxs)("div",{className:"mb-6",children:[(0,r.jsx)(d.X3,{children:"Custom CSS Classes"}),(0,r.jsx)(c.k,{categoryName:"Custom CSS Classes",source:"examples",examplesContent:k,internationalizationContent:{}})]}),k["Custom CSS Classes"]?.codeExample&&(0,r.jsxs)("div",{className:"space-y-6",children:[(0,r.jsx)(d.NG,{language:"tsx",code:k["Custom CSS Classes"].codeExample}),k["Custom CSS Classes"]?.cssClasses&&(0,r.jsxs)("div",{children:[(0,r.jsx)("h3",{className:"text-lg font-semibold text-gray-900 dark:text-white mb-4",children:"Available CSS Classes"}),(0,r.jsxs)("div",{className:"grid grid-cols-1 md:grid-cols-2 gap-6",children:[(0,r.jsxs)("div",{children:[(0,r.jsx)("h4",{className:"font-medium text-gray-900 dark:text-white mb-2",children:"Calendar Structure"}),(0,r.jsx)("ul",{className:"text-sm text-gray-700 dark:text-gray-300 space-y-1",children:k["Custom CSS Classes"].cssClasses.calendarStructure.map((e,t)=>(0,r.jsxs)("li",{children:[(0,r.jsx)("code",{children:e.class})," - ",e.description]},t))})]}),(0,r.jsxs)("div",{children:[(0,r.jsx)("h4",{className:"font-medium text-gray-900 dark:text-white mb-2",children:"Interactive Elements"}),(0,r.jsx)("ul",{className:"text-sm text-gray-700 dark:text-gray-300 space-y-1",children:k["Custom CSS Classes"].cssClasses.interactiveElements.map((e,t)=>(0,r.jsxs)("li",{children:[(0,r.jsx)("code",{children:e.class})," - ",e.description]},t))})]})]})]})]})]}),(0,r.jsxs)("section",{id:"icons-labels",className:"bg-bg-secondary rounded-lg border border-border p-8",children:[(0,r.jsxs)("div",{className:"mb-6",children:[(0,r.jsx)(d.X3,{children:"Custom Icons"}),(0,r.jsx)(c.k,{categoryName:"Custom Icons",source:"examples",examplesContent:k,internationalizationContent:{}})]}),(0,r.jsx)("div",{className:"mt-8 space-y-6",children:Object.entries(C["Custom Icons"]||{}).map(([e,t])=>(0,r.jsx)(l.ExampleRenderer,{config:t,exampleKey:e,category:"Custom Icons"},e))})]})]})]})}},56937:(e,t,a)=>{Promise.resolve().then(a.bind(a,46713))}},e=>{e.O(0,[8863,7409,3994,5648,986,4307,9201,4933,6037,7358],()=>e(e.s=56937)),_N_E=e.O()}]);