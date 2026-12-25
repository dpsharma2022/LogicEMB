import CategoryLearningPage from '@/components/content/CategoryLearningPage'

export default function Page() {
  return <CategoryLearningPage title={'Microcontrollers'} description={'Microcontroller learning content published through the LogicEMB content system.'} courseCategoryPattern={/(microcontroller|mcu)/i} tutorialCategories={['Microcontrollers']} />
}
