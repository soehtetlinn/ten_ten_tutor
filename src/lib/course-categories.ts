// src/lib/course-categories.ts
export const courseCategories = {
    "Exam Prep": ["SAT", "ACT", "IGCSE", "GED", "Duolingo"],
    "Language": ["English", "Japanese", "Chinese"],
    "Academic": ["Mathematics", "Physics", "Chemistry", "Biology", "History", "Social Science"],
    "Career": ["Coding", "Content Writing", "Graphic Designing"],
    "Self-Development": ["Mindfulness", "Public Relations", "Social Skills"]
};

export const allSubjects = Object.values(courseCategories).flat();
