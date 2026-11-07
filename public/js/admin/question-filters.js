export function questionMatchesWorld(question, worldId = '') {
    return !worldId || (worldId === '__unassigned'
        ? !question.worldIds?.length
        : Boolean(question.worldIds?.includes(worldId)));
}

export function questionFilterOptions(categories, questions, worldId = '', categoryId = '') {
    const worldQuestions = questions.filter(question => questionMatchesWorld(question, worldId));
    const matchingCategoryIds = new Set(worldQuestions.map(question => question.categoryId));
    const availableCategories = categories.filter(category => !worldId
        || (worldId !== '__unassigned' && category.worldIds?.includes(worldId))
        || matchingCategoryIds.has(category.id));
    const selectedCategory = availableCategories.some(category => category.id === categoryId) ? categoryId : '';
    const scopedQuestions = worldQuestions.filter(question => !selectedCategory || question.categoryId === selectedCategory);
    const tags = [...new Set(scopedQuestions.flatMap(question => question.tag || []).filter(Boolean))]
        .sort((a, b) => a.localeCompare(b, 'de'));
    return { categories: availableCategories, categoryId: selectedCategory, tags };
}
