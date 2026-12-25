import CategoryLearningPage from '@/components/content/CategoryLearningPage'

export default function Page() {
  return <CategoryLearningPage title={'SQL'} description={'SQL tutorials and courses published through the LogicEMB content system.'} courseCategoryPattern={/sql/i} tutorialCategories={['SQL']} />
}
