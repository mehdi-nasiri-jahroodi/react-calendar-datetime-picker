'use client'

import { HeadingLink } from '../components/HeadingLink'
import { CodeBlock, Breadcrumb, FeatureList } from '../components'
import { renderText } from '../components/renderText'
import { SITE_URL } from '../config/pages'
import { installationContent } from './installationContent'

export default function Installation() {
  return (
    <div className='max-w-4xl mx-auto px-2 sm:px-6 py-12'>
      <div className='prose prose-lg max-w-none'>
        <Breadcrumb>GET STARTED &gt;</Breadcrumb>
        <h1>{installationContent.title}</h1>

        <p>{installationContent.intro}</p>

        <h2 id='package-managers'>
          {installationContent.packageManagers.title}
          <HeadingLink id='package-managers' />
        </h2>

        <p>{installationContent.packageManagers.description}</p>

        <CodeBlock
          language='bash'
          code={installationContent.packageManagers.commands.npm}
          className='mb-4'
        />

        <CodeBlock
          language='bash'
          code={installationContent.packageManagers.commands.yarn}
          className='mb-4'
        />

        <CodeBlock
          language='bash'
          code={installationContent.packageManagers.commands.pnpm}
          className='mb-4'
        />

        <h2 id='import-styles'>
          {installationContent.importStyles.title}
          <HeadingLink id='import-styles' />
        </h2>

        <p>{installationContent.importStyles.description}</p>

        <CodeBlock
          language='tsx'
          code={installationContent.importStyles.code}
          className='mb-4'
        />

        <h2 id='ai-tools'>
          {installationContent.aiTools.title}
          <HeadingLink id='ai-tools' />
        </h2>

        <p>{installationContent.aiTools.description}</p>

        <p>
          <a href={`${SITE_URL}/llms.txt`}>{`${SITE_URL}/llms.txt`}</a>
        </p>

        <p>{renderText(installationContent.aiTools.note)}</p>

        <FeatureList
          title='Next Steps'
          items={installationContent.nextSteps}
          variant='next-steps'
          headingLevel={2}
        />
      </div>
    </div>
  )
}
