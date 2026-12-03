import lessonBank from './grammarLessonBank.json';
export type Exercise = { prompt: string; answer: string; distractor: string; why: string };
export const extraExercises:Record<string,Exercise[]> = Object.fromEntries(Object.entries(lessonBank).map(([id,lesson])=>[id,lesson.additional]));
