import CategoryLearningPage from '@/components/content/CategoryLearningPage'

export default function Page() {
  return <CategoryLearningPage title={'JavaScript'} description={'JavaScript tutorials and courses published through the LogicEMB content system.'} courseCategoryPattern={/javascript/i} tutorialCategories={['JavaScript']} />
}
