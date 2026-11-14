import test from 'node:test';
import assert from 'node:assert/strict';
import { QuizController } from '../public/js/quiz-controller.js';
import { QuizState } from '../public/js/quiz-state.js';

function round(flags = {}) {
    const state = new QuizState();
    state.currentSequence = [{ id: 1, correct: 0, answers: ['A', 'B', 'C', 'D'], difficulty: 'hero', ...flags }];
    const pulses = [];
    const view = Object.fromEntries(['markAnswerButton', 'renderFeedback', 'disableAnswerButton', 'updateScore', 'highlightCorrectAnswer', 'renderBackgroundKnowledge', 'lockAnswers'].map(name => [name, () => {}]));
    view.showPoints = points => pulses.push(points);
    const controller = new QuizController({ state, view });
    controller.pickFeedbackArray = () => [];
    controller.renderAbility = () => {};
    return { answer: index => controller.handleAnswerSelected(index), pulses, state };
}

test('points effect shows first-attempt points exactly once', () => {
    const quiz = round();quiz.answer(0);quiz.answer(0);
    assert.deepEqual(quiz.pulses, [5]);
});

test('first miss has no final points pulse; second miss shows zero once', () => {
    const quiz = round();quiz.answer(1);
    assert.deepEqual(quiz.pulses, []);
    quiz.answer(2);quiz.answer(3);
    assert.deepEqual(quiz.pulses, [0]);
});

test('second-attempt pulse uses actual awarded points, including hero abilities', () => {
    for (const [flags, expected] of [[{}, 1], [{ abilityShield: true }, 2]]) {
        const quiz = round(flags);quiz.answer(1);quiz.answer(0);
        assert.deepEqual(quiz.pulses, [expected]);
        assert.equal(quiz.state.score, expected);
    }
    const lucky = round({ abilityLucky: true });lucky.answer(1);lucky.answer(2);
    assert.deepEqual(lucky.pulses, [1]);
    const focus = round({ abilityFocus: true });focus.answer(0);
    assert.deepEqual(focus.pulses, [2]);
});
