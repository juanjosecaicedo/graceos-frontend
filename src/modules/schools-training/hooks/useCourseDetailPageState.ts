"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "@/context/i18n-context";
import { useCourse } from "./useCoursesQueries";
import { useLessons } from "./useLessonsQueries";
import { useEnrollments } from "./useEnrollmentsQueries";
import { useCoursesMutations } from "./useCoursesMutations";
import { useLessonsMutations } from "./useLessonsMutations";
import { useEnrollmentsMutations } from "./useEnrollmentsMutations";
import { CourseLessonResource } from "../types";
import {
  getCourseSchema, getLessonSchema, getBatchEnrollmentSchema,
  CourseFormData, LessonFormData, BatchEnrollmentFormData,
} from "../validations";

export type CourseDetailTab = "lessons" | "enrollments" | "assessments" | "discussion";

export function useCourseDetailPageState() {
  const { id } = useParams() as { id: string };
  const router = useRouter();
  const courseId = Number(id);
  const { t, locale } = useTranslation();

  const { data: course, isLoading: isCourseLoading } = useCourse(id);
  const { data: lessonsData } = useLessons({ course_id: courseId, perPage: 100 });
  const { data: enrollData } = useEnrollments({ course_id: courseId, perPage: 100 });
  const lessons = lessonsData?.data || [];
  const enrollments = enrollData?.data || [];

  const { update: updateCourse, destroy: deleteCourse, isLoading: isCourseMutating } = useCoursesMutations();
  const { create: createLesson, update: updateLesson, destroy: deleteLesson, isLoading: isLessonLoading } = useLessonsMutations();
  const { create: createEnrollment, destroy: deleteEnrollment, isLoading: isEnrollLoading } = useEnrollmentsMutations();

  const [activeTab, setActiveTab] = useState<CourseDetailTab>("lessons");
  const [viewingLesson, setViewingLesson] = useState<CourseLessonResource | null>(null);
  const [editingLesson, setEditingLesson] = useState<CourseLessonResource | null>(null);
  const [isLessonOpen, setIsLessonOpen] = useState(false);
  const [isEnrollOpen, setIsEnrollOpen] = useState(false);
  const [isEditCourseOpen, setIsEditCourseOpen] = useState(false);
  const [isDelCourseOpen, setIsDelCourseOpen] = useState(false);
  const [delLessonId, setDelLessonId] = useState<number | string | null>(null);
  const [delEnrollId, setDelEnrollId] = useState<number | string | null>(null);

  const courseForm = useForm<CourseFormData>({
    resolver: zodResolver(getCourseSchema(t)),
    defaultValues: { status: "active", level: "basic", is_public_to_members: true, tutor_ids: [] },
  });
  const lessonForm = useForm<LessonFormData>({
    resolver: zodResolver(getLessonSchema(t)),
    defaultValues: { course_id: courseId, order: lessons.length + 1, duration_minutes: 45, is_published: true },
  });
  const batchEnrollForm = useForm<BatchEnrollmentFormData>({
    resolver: zodResolver(getBatchEnrollmentSchema(t)),
    defaultValues: { course_id: courseId, member_ids: [], status: "active", enrolled_at: new Date().toISOString().split("T")[0], notify_students: true },
  });

  const openEditCourse = () => {
    if (!course) return;
    const { name, description, level, status, is_public_to_members, is_under_construction, thumbnail_file_id, church_id, tutor_ids } = course.attributes;
    courseForm.reset({ name, description, level, status, is_public_to_members: is_public_to_members ?? true, is_under_construction: is_under_construction ?? false, thumbnail_file_id: thumbnail_file_id ?? null, church_id, tutor_ids: tutor_ids ?? [] });
    setIsEditCourseOpen(true);
  };

  const onCourseSubmit = async (data: CourseFormData) => {
    await updateCourse.mutateAsync({ id: courseId, ...data });
    setIsEditCourseOpen(false);
  };
  const onConfirmDeleteCourse = async () => {
    await deleteCourse.mutateAsync(courseId);
    setIsDelCourseOpen(false);
    router.push(`/${locale}/schools-training`);
  };
  const onLessonSubmit = async (data: LessonFormData) => {
    if (!editingLesson) await createLesson.mutateAsync(data);
    else await updateLesson.mutateAsync({ id: editingLesson.id, ...data });
    setIsLessonOpen(false);
  };
  const onBatchEnrollSubmit = async (data: BatchEnrollmentFormData) => {
    for (const memberId of data.member_ids) {
      await createEnrollment.mutateAsync({
        course_id: data.course_id, member_id: memberId, enrolled_at: data.enrolled_at,
        status: data.status, progress: data.status === "complete" ? 100 : 0,
      });
    }
    setIsEnrollOpen(false);
  };

  return {
    courseId, course, isCourseLoading, lessons, enrollments, activeTab, setActiveTab,
    viewingLesson, setViewingLesson, editingLesson, setEditingLesson, isLessonOpen, setIsLessonOpen,
    isEnrollOpen, setIsEnrollOpen, isEditCourseOpen, setIsEditCourseOpen, isDelCourseOpen, setIsDelCourseOpen,
    delLessonId, setDelLessonId, delEnrollId, setDelEnrollId, courseForm, lessonForm, batchEnrollForm,
    openEditCourse, onCourseSubmit, onConfirmDeleteCourse, onLessonSubmit, onBatchEnrollSubmit,
    deleteLesson, deleteEnrollment, isCourseMutating, isLessonLoading, isEnrollLoading, t, locale,
  };
}
