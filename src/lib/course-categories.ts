// src/lib/course-categories.ts

export type TagCategory = {
    category: string;
    tags: string[];
};

export const courseTagsByCategory: TagCategory[] = [
    {
        category: "Test Prep",
        tags: ["SAT", "ACT", "IGCSE", "GED", "Duolingo", "IELTS"],
    },
    {
        category: "Languages",
        tags: ["English", "Japanese", "Chinese"],
    },
    {
        category: "Academic",
        tags: ["Mathematics", "Physics", "Chemistry", "Biology", "History", "Social Science"],
    },
    {
        category: "Professional",
        tags: ["Coding", "Content Writing", "Graphic Designing"],
    },
    {
        category: "Personal Development",
        tags: ["Mindfulness", "Public Relations", "Social Skills"],
    }
];


export const courseTags = courseTagsByCategory.flatMap(category => category.tags);
