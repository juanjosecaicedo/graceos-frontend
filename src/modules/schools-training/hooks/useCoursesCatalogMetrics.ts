"use client";

import { useMemo } from "react";
import { CourseMetricSummary, CourseResource, CoursesGlobalMetrics } from "../types";
import { useLessons } from "./useLessonsQueries";
import { useEnrollments } from "./useEnrollmentsQueries";

export function useCoursesCatalogMetrics(courses: CourseResource[], totalCount?: number) {
  const { data: allCoursesData } = useLessons({ perPage: 500 });
  const { data: enrollmentsData } = useEnrollments({ perPage: 500 });

  return useMemo(() => {
    const lessons = allCoursesData?.data ?? [];
    const enrollments = enrollmentsData?.data ?? [];
    const byCourse: Record<string, CourseMetricSummary> = {};

    for (const c of courses) {
      const cid = Number(c.id);
      const cLessons = lessons.filter((l) => Number(l.attributes.course_id) === cid);
      const cEnrolls = enrollments.filter((e) => Number(e.attributes.course_id) === cid);
      const lessonsCount = cLessons.length || c.attributes.lessons_count || 0;
      const publishedLessonsCount =
        cLessons.filter((l) => l.attributes.is_published).length ||
        c.attributes.published_lessons_count ||
        lessonsCount;
      const durationMinutes =
        cLessons.reduce((acc, l) => acc + (Number(l.attributes.duration_minutes) || 0), 0) ||
        c.attributes.duration_minutes ||
        0;
      const studentsCount = cEnrolls.length || c.attributes.enrollments_count || 0;
      const avgCompletion = cEnrolls.length
        ? Math.round(
            cEnrolls.reduce((acc, e) => acc + (parseFloat(String(e.attributes.progress)) || 0), 0) /
              cEnrolls.length
          )
        : Math.round(c.attributes.average_progress || 0);

      byCourse[String(c.id)] = {
        lessonsCount,
        publishedLessonsCount,
        durationMinutes,
        studentsCount,
        avgCompletion,
      };
    }

    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    const studentsThisMonth = enrollments.filter((e) => {
      const d = new Date(e.attributes.enrolled_at || e.attributes.created_at);
      return !Number.isNaN(d.getTime()) && d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    }).length;

    const publishedLessonsList = lessons.filter((l) => l.attributes.is_published);
    const coursesWithLessonsSet = new Set(publishedLessonsList.map((l) => l.attributes.course_id));
    const totalAvgCompletion = enrollments.length
      ? Math.round(
          enrollments.reduce((acc, e) => acc + (parseFloat(String(e.attributes.progress)) || 0), 0) /
            enrollments.length
        )
      : courses.length
        ? Math.round(
            courses.reduce((acc, c) => acc + (byCourse[String(c.id)]?.avgCompletion || 0), 0) /
              courses.length
          )
        : 0;

    const activeCourses = courses.filter((c) => c.attributes.status === "active").length;
    const globalMetrics: CoursesGlobalMetrics = {
      totalCourses: totalCount ?? courses.length,
      activeCourses,
      inactiveCourses: Math.max(0, (totalCount ?? courses.length) - activeCourses),
      basicCourses: courses.filter((c) => c.attributes.level === "basic").length,
      intermediateCourses: courses.filter((c) => c.attributes.level === "intermediate").length,
      advancedCourses: courses.filter((c) => c.attributes.level === "advanced").length,
      totalStudents: enrollmentsData?.meta?.total ?? enrollments.length,
      studentsThisMonth,
      publishedLessons: publishedLessonsList.length,
      coursesWithLessons: coursesWithLessonsSet.size || courses.length,
      avgCompletion: totalAvgCompletion,
    };

    return { byCourse, globalMetrics };
  }, [allCoursesData?.data, enrollmentsData?.data, enrollmentsData?.meta?.total, courses, totalCount]);
}
