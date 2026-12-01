import { useParams } from "next/navigation";
import { useTranslation } from "@/context/i18n-context";
import { useCourse } from "./useCoursesQueries";
import { useLessons } from "./useLessonsQueries";

/** Course, lessons and breadcrumbs shared by the evaluation pages. */
export const useAssessmentPageContext = () => {
  const params = useParams<{ id: string; assessmentId?: string }>();
  const { t, locale } = useTranslation();
  const courseId = Number(params.id);
  const { data: course, isLoading } = useCourse(courseId);
  const { data: lessonsData } = useLessons({ course_id: courseId, perPage: 100 });
  const lessons = [...(lessonsData?.data ?? [])].sort((a, b) => a.attributes.order - b.attributes.order);
  const courseHref = `/${locale}/schools-training/${courseId}`;
  const breadcrumbs = [
    { label: t("schools.title"), href: `/${locale}/schools-training` },
    { label: course?.attributes.name ?? "…", href: courseHref },
  ];

  return { courseId, assessmentId: params.assessmentId, course, isLoading, lessons, courseHref, breadcrumbs, t, locale };
};
