import { Route, Routes } from 'react-router-dom'
import { AcademicSection } from '@/components/common/AcademicSection'
import { CareerOpportunitiesSection } from '@/components/common/CareerOpportunitiesSection'
import { FinalCTASection } from '@/components/common/FinalCTASection'
import { HeroSection } from '@/components/common/HeroSection'
import { LearningResourcesSection } from '@/components/common/LearningResourcesSection'
import { StudentJourneySection } from '@/components/common/StudentJourneySection'
import { ValuePropositionSection } from '@/components/common/ValuePropositionSection'
import { AcademicsPage } from '@/pages/AcademicsPage'
import { LoginPage } from '@/pages/LoginPage'
import { RegisterPage } from '@/pages/RegisterPage'
import { ForgotPasswordPage } from '@/pages/ForgotPasswordPage'
import { ResetPasswordPage } from '@/pages/ResetPasswordPage'
import { AuthConfirmationPage } from '@/pages/AuthConfirmationPage'
import { SemesterPage } from '@/pages/SemesterPage'
import { SubjectPage } from '@/pages/SubjectPage'
import { UnitPage } from '@/pages/UnitPage'
import { DashboardPage } from '@/pages/DashboardPage'
import { MaterialViewerPage } from '@/pages/MaterialViewerPage'
import { ProgramPage } from '@/pages/ProgramPage'
import { UniversityPage } from '@/pages/UniversityPage'
import { LegacyAcademicRedirect } from '@/routes/LegacyAcademicRedirect'
import { AdminDashboardPage } from '@/pages/admin/AdminDashboardPage'
import { AdminMaterialsPage } from '@/pages/admin/AdminMaterialsPage'
import { AdminProgramsPage } from '@/pages/admin/AdminProgramsPage'
import { AdminSemestersPage } from '@/pages/admin/AdminSemestersPage'
import { AdminSubjectsPage } from '@/pages/admin/AdminSubjectsPage'
import { AdminUniversitiesPage } from '@/pages/admin/AdminUniversitiesPage'
import {
  AdminMaterialsEntryPage,
  AdminProgramsEntryPage,
  AdminSemestersEntryPage,
  AdminSubjectsEntryPage,
  AdminUnitsEntryPage,
} from '@/pages/admin/AdminSectionEntryPage'
import { AdminUnitsPage } from '@/pages/admin/AdminUnitsPage'
import { PlaceholderPage } from '@/routes/PlaceholderPage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { ProtectedRoute } from '@/routes/ProtectedRoute'
import { AdminRoute } from '@/routes/AdminRoute'

const routePlaceholders = [
  { path: '/courses', title: 'Courses' },
  { path: '/internships', title: 'Internships' },
  { path: '/about', title: 'About EduIntern Voyage' },
  { path: '/contact', title: 'Contact' },
]

export function AppRoutes() {
  return (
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
        <Route
          key={route.path}
          path={route.path}
          element={<PlaceholderPage title={route.title} />}
        />
      ))}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}