import { Suspense, lazy } from 'react'
import { Route, Routes } from 'react-router-dom'
import { AcademicSection } from '@/components/common/AcademicSection'
import { CareerOpportunitiesSection } from '@/components/common/CareerOpportunitiesSection'
import { FinalCTASection } from '@/components/common/FinalCTASection'
import { HeroSection } from '@/components/common/HeroSection'
import { LearningResourcesSection } from '@/components/common/LearningResourcesSection'
import { StudentJourneySection } from '@/components/common/StudentJourneySection'
import { ValuePropositionSection } from '@/components/common/ValuePropositionSection'
import { PageLoader } from '@/components/common/page-loader'
import { PlaceholderPage } from '@/routes/PlaceholderPage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { LegacyAcademicRedirect } from '@/routes/LegacyAcademicRedirect'
import { ProtectedRoute } from '@/routes/ProtectedRoute'
import { AdminRoute } from '@/routes/AdminRoute'

// Route pages are split into their own chunks, so a visitor downloads the code
// for the page they open, not for the whole product. The homepage sections, the
// layout, the providers and the route guards stay in the initial chunk: the
// homepage is the usual landing page, and the guards run before any page loads.
const AcademicsPage = lazy(() =>
  import('@/pages/AcademicsPage').then((module) => ({ default: module.AcademicsPage })),
)
const LoginPage = lazy(() => import('@/pages/LoginPage').then((module) => ({ default: module.LoginPage })))
const RegisterPage = lazy(() =>
  import('@/pages/RegisterPage').then((module) => ({ default: module.RegisterPage })),
)
const ForgotPasswordPage = lazy(() =>
  import('@/pages/ForgotPasswordPage').then((module) => ({ default: module.ForgotPasswordPage })),
)
const ResetPasswordPage = lazy(() =>
  import('@/pages/ResetPasswordPage').then((module) => ({ default: module.ResetPasswordPage })),
)
const AuthConfirmationPage = lazy(() =>
  import('@/pages/AuthConfirmationPage').then((module) => ({ default: module.AuthConfirmationPage })),
)
const DashboardPage = lazy(() =>
  import('@/pages/DashboardPage').then((module) => ({ default: module.DashboardPage })),
)
const UniversityPage = lazy(() =>
  import('@/pages/UniversityPage').then((module) => ({ default: module.UniversityPage })),
)
const ProgramPage = lazy(() =>
  import('@/pages/ProgramPage').then((module) => ({ default: module.ProgramPage })),
)
const SemesterPage = lazy(() =>
  import('@/pages/SemesterPage').then((module) => ({ default: module.SemesterPage })),
)
const SubjectPage = lazy(() =>
  import('@/pages/SubjectPage').then((module) => ({ default: module.SubjectPage })),
)
const UnitPage = lazy(() => import('@/pages/UnitPage').then((module) => ({ default: module.UnitPage })))
const MaterialViewerPage = lazy(() =>
  import('@/pages/MaterialViewerPage').then((module) => ({ default: module.MaterialViewerPage })),
)
const AboutPage = lazy(() => import('@/pages/AboutPage').then((module) => ({ default: module.AboutPage })))
const ContactPage = lazy(() =>
  import('@/pages/ContactPage').then((module) => ({ default: module.ContactPage })),
)

// The admin console stays out of the student bundle. Its pages share one chunk
// group through the admin services and the shared admin list component.
const AdminDashboardPage = lazy(() =>
  import('@/pages/admin/AdminDashboardPage').then((module) => ({ default: module.AdminDashboardPage })),
)
const AdminUniversitiesPage = lazy(() =>
  import('@/pages/admin/AdminUniversitiesPage').then((module) => ({ default: module.AdminUniversitiesPage })),
)
const AdminProgramsPage = lazy(() =>
  import('@/pages/admin/AdminProgramsPage').then((module) => ({ default: module.AdminProgramsPage })),
)
const AdminSemestersPage = lazy(() =>
  import('@/pages/admin/AdminSemestersPage').then((module) => ({ default: module.AdminSemestersPage })),
)
const AdminSubjectsPage = lazy(() =>
  import('@/pages/admin/AdminSubjectsPage').then((module) => ({ default: module.AdminSubjectsPage })),
)
const AdminUnitsPage = lazy(() =>
  import('@/pages/admin/AdminUnitsPage').then((module) => ({ default: module.AdminUnitsPage })),
)
const AdminMaterialsPage = lazy(() =>
  import('@/pages/admin/AdminMaterialsPage').then((module) => ({ default: module.AdminMaterialsPage })),
)
const AdminMaterialsEntryPage = lazy(() =>
  import('@/pages/admin/AdminSectionEntryPage').then((module) => ({ default: module.AdminMaterialsEntryPage })),
)
const AdminProgramsEntryPage = lazy(() =>
  import('@/pages/admin/AdminSectionEntryPage').then((module) => ({ default: module.AdminProgramsEntryPage })),
)
const AdminSemestersEntryPage = lazy(() =>
  import('@/pages/admin/AdminSectionEntryPage').then((module) => ({ default: module.AdminSemestersEntryPage })),
)
const AdminSubjectsEntryPage = lazy(() =>
  import('@/pages/admin/AdminSectionEntryPage').then((module) => ({ default: module.AdminSubjectsEntryPage })),
)
const AdminUnitsEntryPage = lazy(() =>
  import('@/pages/admin/AdminSectionEntryPage').then((module) => ({ default: module.AdminUnitsEntryPage })),
)

const routePlaceholders = [
  { path: '/courses', title: 'Courses' },
  { path: '/internships', title: 'Internships' },
]

export function AppRoutes() {
  return (
    // The navbar and footer live outside this boundary, so only the routed page
    // area shows the loader while its chunk arrives.
    <Suspense fallback={<PageLoader label="Loading page" />}>
      <Routes>
        <Route
          path="/"
          element={
            <>
              <HeroSection />
              <ValuePropositionSection />
              <AcademicSection />
              <LearningResourcesSection />
              <CareerOpportunitiesSection />
              <StudentJourneySection />
              <FinalCTASection />
            </>
          }
        />
        <Route path="/academics" element={<AcademicsPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/auth/confirm" element={<AuthConfirmationPage />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />
        <Route path="/academics/:universitySlug" element={<UniversityPage />} />
        <Route path="/academics/:universitySlug/:programSlug" element={<ProgramPage />} />
        <Route
          path="/academics/:universitySlug/:programSlug/semester/:semesterSlug"
          element={<SemesterPage />}
        />
        <Route
          path="/academics/:universitySlug/:programSlug/semester/:semesterSlug/subject/:subjectSlug"
          element={<SubjectPage />}
        />
        <Route
          path="/academics/:universitySlug/:programSlug/semester/:semesterSlug/subject/:subjectSlug/unit/:unitSlug"
          element={<UnitPage />}
        />
        <Route
          path="/academics/:universitySlug/:programSlug/semester/:semesterSlug/subject/:subjectSlug/unit/:unitSlug/material/:materialSlug"
          element={<MaterialViewerPage />}
        />

        {/* Academic URLs written before the university slug keep working. */}
        <Route
          path="/academics/:programSlug/semester/:semesterSlug"
          element={<LegacyAcademicRedirect level="semester" />}
        />
        <Route
          path="/academics/:programSlug/semester/:semesterSlug/subject/:subjectSlug"
          element={<LegacyAcademicRedirect level="subject" />}
        />
        <Route
          path="/academics/:programSlug/semester/:semesterSlug/subject/:subjectSlug/unit/:unitSlug"
          element={<LegacyAcademicRedirect level="unit" />}
        />
        <Route
          path="/academics/:programSlug/semester/:semesterSlug/subject/:subjectSlug/unit/:unitSlug/material/:materialSlug"
          element={<LegacyAcademicRedirect level="material" />}
        />
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminDashboardPage />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/universities"
          element={
            <AdminRoute>
              <AdminUniversitiesPage />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/programs"
          element={
            <AdminRoute>
              <AdminProgramsEntryPage />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/semesters"
          element={
            <AdminRoute>
              <AdminSemestersEntryPage />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/subjects"
          element={
            <AdminRoute>
              <AdminSubjectsEntryPage />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/units"
          element={
            <AdminRoute>
              <AdminUnitsEntryPage />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/materials"
          element={
            <AdminRoute>
              <AdminMaterialsEntryPage />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/universities/:universityId/programs"
          element={
            <AdminRoute>
              <AdminProgramsPage />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/universities/:universityId/programs/:programId/semesters"
          element={
            <AdminRoute>
              <AdminSemestersPage />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/universities/:universityId/programs/:programId/semesters/:semesterId/subjects"
          element={
            <AdminRoute>
              <AdminSubjectsPage />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/universities/:universityId/programs/:programId/semesters/:semesterId/subjects/:subjectId/units"
          element={
            <AdminRoute>
              <AdminUnitsPage />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/universities/:universityId/programs/:programId/semesters/:semesterId/subjects/:subjectId/units/:unitId/materials"
          element={
            <AdminRoute>
              <AdminMaterialsPage />
            </AdminRoute>
          }
        />
        {routePlaceholders.map((route) => (
          <Route key={route.path} path={route.path} element={<PlaceholderPage title={route.title} />} />
        ))}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  )
}
