import test from 'node:test';
import assert from 'node:assert/strict';
import { createQuestionImagePreloader } from '../public/js/question-image-preload.js';
import { cachedImageUrl } from '../public/js/image-cache.js';
import { thumbnailUrl } from '../public/js/thumbnail.js';
import { QuizView } from '../public/js/quiz-view.js';

test('local images share a release key while external and temporary URLs stay unchanged', () => {
    const previous = globalThis.window;
    globalThis.window = { location: new URL('https://quiz-hero.de/admin/') };
    try {
        assert.equal(cachedImageUrl('../images/example.png'), 'https://quiz-hero.de/images/example.png?asset=dev');
        assert.equal(cachedImageUrl('https://other.test/image.png'), 'https://other.test/image.png');
        assert.equal(cachedImageUrl('blob:example'), 'blob:example');
        assert.equal(cachedImageUrl('../images/uploads/test-unique.png'), 'https://quiz-hero.de/images/uploads/test-unique.png');
        assert.equal(thumbnailUrl('../images/uploads/test-unique.png'), '/thumbnail.php?image=images%2Fuploads%2Ftest-unique.png');
        assert.equal(thumbnailUrl('../images/example.png'), '/thumbnail.php?image=images%2Fexample.png&asset=dev');
        assert.equal(thumbnailUrl('../images/example.png', 'new-version'), '/thumbnail.php?image=images%2Fexample.png&asset=dev&revision=new-version');
        assert.equal(cachedImageUrl('https://quiz-hero.de/api/index.php'), 'https://quiz-hero.de/api/index.php');
    } finally { globalThis.window = previous; }
});

test('only one next image is prefetched; data saver, slow network and round end cancel it', () => {
    const created = [];
    const network = {};
    const preloader = createQuestionImagePreloader({
        createImage: () => { const image = { removeAttribute(name) { delete this[name]; } }; created.push(image); return image; },
        connection: () => network
    });
    const next = { type: 'image', imageUrl: 'images/next.png' };
    preloader.preload(next);
    preloader.preload(next);
    assert.equal(created.length, 1);
    assert.equal(created[0].fetchPriority, 'low');
    assert.equal(created[0].onerror, undefined);
    network.saveData = true;
    preloader.preload(next);
    assert.equal(created[0].src, undefined);
    assert.equal(created.length, 1);
    network.saveData = false;
    network.effectiveType = '2g';
    preloader.preload(next);
    assert.equal(created.length, 1);
    network.effectiveType = '4g';
    preloader.preload(next);
    preloader.preload(null);
    assert.equal(created.length, 2);
    assert.equal(created[1].src, undefined);
});

test('next image waits for current image; stale loads cannot prefetch after leaving quiz', () => {
    const previous = globalThis.Image;
    const created = [];
    globalThis.Image = class { constructor() { created.push(this); } };
    const classes = { add() {}, remove() {}, toggle() {} };
    const view = Object.create(QuizView.prototype);
    const prefetched = [];
    view.questionImagePreloader = { clear() {}, preload: question => prefetched.push(question) };
    view.elements = {
        questionElement: {}, questionImage: { classList: classes, parentElement: null },
        quizContent: { dataset: {}, querySelector() { return null; } }, quizHeadertext: {},
        answerButtons: [], nextButton: { classList: classes }, feedbackIconCorrect: { classList: classes },
        feedbackIconIncorrect: { classList: classes }, currentQuestion: {}, totalQuestions: {}
    };
    view.renderBackgroundKnowledge = () => {};
    view.renderFeedback = () => {};
    try {
        const next = { type: 'image', imageUrl: 'images/next.png' };
        view.renderQuestion({ type: 'image', imageUrl: 'images/current.png', answers: [] }, { index: 1, total: 2, nextQuestion: next });
        assert.equal(prefetched.length, 0);
        created[0].onload();
        assert.deepEqual(prefetched, [next]);
        view.renderQuestion({ type: 'image', imageUrl: 'images/other.png', answers: [] }, { index: 2, total: 2 });
        view.imageRequest++;
        created[1].onload();
        assert.equal(prefetched.length, 1);
    } finally { globalThis.Image = previous; }
});
