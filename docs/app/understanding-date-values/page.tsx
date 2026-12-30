'use client'

import { HeadingLink } from '../components/HeadingLink'
import { Breadcrumb, CodeBlock, FeatureList, Important } from '../components'
import { renderText } from '../components/renderText'
import { understandingDateValuesContent } from './understandingDateValuesContent'

export default function UnderstandingDateValues() {
  const { title, intro, parameters, monthWarning, sections, nextSteps } =
    understandingDateValuesContent

  return (
    <div className='max-w-4xl mx-auto px-2 sm:px-6 py-12'>
      <div className='prose prose-lg max-w-none'>
        <Breadcrumb>GET STARTED &gt;</Breadcrumb>
        <h1>{title}</h1>
        <p>{renderText(intro)}</p>

        <table>
          <thead>
            <tr>
              <th>Parameter</th>
              <th>Example</th>
              <th>Use it to</th>
            </tr>
          </thead>
          <tbody>
            {parameters.map((parameter) => (
              <tr key={parameter.name}>
                <td>
                  <code>{parameter.name}</code>
                </td>
                <td>{parameter.example}</td>
                <td>{renderText(parameter.use)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <Important>
          <p>{renderText(monthWarning)}</p>
        </Important>

        {sections.map((section) => (
          <section key={section.id}>
            <h2 id={section.id}>
              {section.title}
              <HeadingLink id={section.id} />
            </h2>
            {section.text && <p>{renderText(section.text)}</p>}
            <CodeBlock code={section.code} className='mb-4' />
            {section.after && <p>{renderText(section.after)}</p>}
          </section>
        ))}

        <FeatureList
          title='Next Steps'
          items={nextSteps}
          variant='next-steps'
          headingLevel={2}
        />
      </div>
    </div>
  )
}
