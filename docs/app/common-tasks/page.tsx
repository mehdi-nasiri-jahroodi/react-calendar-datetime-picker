'use client'

import Link from 'next/link'
import { HeadingLink } from '../components/HeadingLink'
import { Breadcrumb, CodeBlock } from '../components'
import { renderText } from '../components/renderText'
import { commonTasksContent } from './commonTasksContent'

export default function CommonTasks() {
  const { title, intro, tasks } = commonTasksContent

  return (
    <div className='max-w-4xl mx-auto px-2 sm:px-6 py-12'>
      <div className='prose prose-lg max-w-none'>
        <Breadcrumb>GET STARTED &gt;</Breadcrumb>
        <h1>{title}</h1>
        <p>{intro}</p>
        <ul>
          {tasks.map((task) => (
            <li key={task.id}>
              <a href={`#${task.id}`}>{task.title}</a>
            </li>
          ))}
        </ul>

        {tasks.map((task) => (
          <section key={task.id}>
            <h2 id={task.id}>
              {task.title}
              <HeadingLink id={task.id} />
            </h2>
            <p>{renderText(task.text)}</p>
            {task.code && <CodeBlock code={task.code} className='mb-4' />}
            {task.after && <p>{renderText(task.after)}</p>}
            {task.link && (
              <p>
                <Link href={task.link.href}>{task.link.text}</Link>
              </p>
            )}
          </section>
        ))}
      </div>
    </div>
  )
}
