"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "@/context/i18n-context";
import { useCourse } from "./useCoursesQueries";
import { useLessons } from "./useLessonsQueries";
import { useEnrollments } from "./useEnrollmentsQueries";
import { useLessonsMutations } from "./useLessonsMutations";
import { useEnrollmentsMutations } from "./useEnrollmentsMutations";
import { CourseLessonResource } from "../types";
import { getLessonSchema, getEnrollmentSchema, LessonFormData, EnrollmentFormData } from "../validations";

export function useCourseDetailPageState() {
  const { id } = useParams() as { id: string };
  const courseId = Number(id);
  const { t, locale } = useTranslation();

  const { data: course, isLoading: isCourseLoading } = useCourse(id);
  const { data: lessonsData } = useLessons({ course_id: courseId, perPage: 100 });
  const { data: enrollData } = useEnrollments({ course_id: courseId, perPage: 100 });
  const lessons = lessonsData?.data || [];
  const enrollments = enrollData?.data || [];

  const { create: createLesson, update: updateLesson, destroy: deleteLesson, isLoading: isLessonLoading } = useLessonsMutations();
  const { create: createEnrollment, destroy: deleteEnrollment, isLoading: isEnrollLoading } = useEnrollmentsMutations();

  const [activeTab, setActiveTab] = useState<"lessons" | "enrollments">("lessons");
  const [viewingLesson, setViewingLesson] = useState<CourseLessonResource | null>(null);
  const [editingLesson, setEditingLesson] = useState<CourseLessonResource | null>(null);
  const [isLessonOpen, setIsLessonOpen] = useState(false);
  const [isEnrollOpen, setIsEnrollOpen] = useState(false);
  const [delLessonId, setDelLessonId] = useState<number | string | null>(null);
  const [delEnrollId, setDelEnrollId] = useState<number | string | null>(null);

  const lessonForm = useForm<LessonFormData>({
    resolver: zodResolver(getLessonSchema(t)),
    defaultValues: { course_id: courseId, order: lessons.length + 1, duration_minutes: 45, is_published: true },
  });

  const enrollForm = useForm<EnrollmentFormData>({
    resolver: zodResolver(getEnrollmentSchema(t)),
    defaultValues: { course_id: courseId, status: "active", progress: 0, enrolled_at: new Date().toISOString().split("T")[0] },
  });

  const onLessonSubmit = async (data: LessonFormData) => {
    if (!editingLesson) await createLesson.mutateAsync(data);
    else await updateLesson.mutateAsync({ id: editingLesson.id, ...data });
    setIsLessonOpen(false);
  };

  const onEnrollSubmit = async (data: EnrollmentFormData) => {
    await createEnrollment.mutateAsync(data);
    setIsEnrollOpen(false);
  };

  return {
    courseId,
    course,
    isCourseLoading,
    lessons,
    enrollments,
    activeTab,
    setActiveTab,
    viewingLesson,
    setViewingLesson,
    editingLesson,
    setEditingLesson,
    isLessonOpen,
    setIsLessonOpen,
    isEnrollOpen,
    setIsEnrollOpen,
    delLessonId,
    setDelLessonId,
    delEnrollId,
    setDelEnrollId,
    lessonForm,
    enrollForm,
    onLessonSubmit,
    onEnrollSubmit,
    deleteLesson,
    deleteEnrollment,
    isLessonLoading,
    isEnrollLoading,
    t,
    locale,
  };
}

