import { accountMenuLinks } from '../public/js/account-menu.js';
import { buildPassportModel, selectionUrl, passportDate, difficultySuccessCards } from '../public/js/passport.js';
import { createQuizInvitation, readQuizInvitation, shareQuizInvitation } from '../public/js/quiz-invitation.js';
import { QuizController } from '../public/js/quiz-controller.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { spawn, spawnSync } from 'node:child_process';
import { validateCategories, validateTags } from '../public/js/validators.js';
import { QuizDataService } from '../public/js/quiz-data-service.js';
import { UserService, SESSION_EXPIRED_MESSAGE } from '../public/js/user-service.js';
import { createRequire } from 'node:module';
import { createFormGuard } from '../public/js/form-guard.js';
import { createSaveButtonState } from '../public/js/save-button-state.js';
import { completeDialogSave } from '../public/js/dialog.js';
import { QuizState } from '../public/js/quiz-state.js';
import { revealStatus } from '../public/js/status-navigation.js';
import { createResultShare, supportsResultShare, shareResult } from '../public/js/result-share.js';
import { createLoadingStatus } from '../public/js/admin/loading-status.js';
import { souvenirItems, startedSouvenirs, renderSouvenirCollection, renderSouvenirUnlock } from '../public/js/souvenirs.js';
import { isAvatarAvailable } from '../public/js/avatar-policy.js';
import { categoryWorldRemovalImpact } from '../public/js/admin/world-impact.js';
import { abilityUseReason } from '../public/js/hero-abilities.js';
import { abilityDialogItems } from '../public/js/quiz-abilities.js';
import { avatarRewardSummary } from '../public/js/admin/avatar-rewards.js';
import { questionFilterOptions } from '../public/js/admin/question-filters.js';

test('admin question filters narrow categories by world and tags by world/category without hiding directly assigned questions', () => {
    const categories = [{id:'florenz',worldIds:['italien']},{id:'rom',worldIds:['italien']},{id:'berlin',worldIds:['deutschland']},{id:'leer',worldIds:['italien']}];
    const questions = [
        {categoryId:'florenz',worldIds:['italien'],tag:['Kunst','Architektur']},
        {categoryId:'rom',worldIds:['italien'],tag:['Antike']},
        {categoryId:'berlin',worldIds:['deutschland'],tag:['Politik']},
        {categoryId:'florenz',worldIds:['italien','kunst'],tag:['Malerei']},
        {categoryId:'berlin',worldIds:[],tag:['Offen']}
    ];
    const city = questionFilterOptions(categories,questions,'','florenz');
    assert.deepEqual(city.tags,['Architektur','Kunst','Malerei']);
    const world = questionFilterOptions(categories,questions,'italien','berlin');
    assert.deepEqual(world.categories.map(c=>c.id),['florenz','rom','leer']);
    assert.equal(world.categoryId,'');
    assert.equal(world.tags.includes('Politik'),false);
    const direct = questionFilterOptions(categories,questions,'kunst','florenz');
    assert.deepEqual(direct.categories.map(c=>c.id),['florenz']);
    assert.deepEqual(direct.tags,['Malerei']);
    const unassigned = questionFilterOptions(categories,questions,'__unassigned','florenz');
    assert.deepEqual(unassigned.categories.map(c=>c.id),['berlin']);
    assert.deepEqual(unassigned.tags,['Offen']);
    assert.equal(unassigned.categoryId,'');
    assert.equal(questionFilterOptions(categories,questions,'','rom').categoryId,'rom');
    assert.deepEqual(questionFilterOptions(categories,questions,'italien','leer').tags,[]);
    assert.deepEqual(questionFilterOptions(categories,questions,'missing','rom').categories,[]);
});

test('email verification does not store a profile or replace the existing login', async () => {
    const service = new UserService({ fetchFn: async () => new Response(JSON.stringify({ok:true,message:'E-Mail bestätigt.'})) });
    let profileWrites = 0;
    service.storeUser = () => { profileWrites++; };
    service.csrfToken = 'existing-session';
    const result = await service.verifyEmail('verification-token');
    assert.equal(result.ok, true);
    assert.equal(profileWrites, 0);
    assert.equal(service.csrfToken, 'existing-session');
});

test('souvenir collection links awarded heroes to the account hero picker and omits an empty hero section', () => {
    const previousDocument=globalThis.document, previousLocation=globalThis.location;
    const node=()=>({children:[],dataset:{},className:'',classList:{add(){}},append(...items){this.children.push(...items);},replaceChildren(...items){this.children=items;},setAttribute(){},addEventListener(){}});
    globalThis.document={createElement:node};globalThis.location={href:'https://example.test/souvenirs.html',origin:'https://example.test'};
    try {
        const root=node();renderSouvenirCollection(root,{avatarRewards:[]});assert.equal(root.children.length,1);
        renderSouvenirCollection(root,{avatarRewards:[{title:'Astra',image:'images/website/avatar/astra.png'},{title:'Neuer Held',image:'images/website/avatar/hero.png'}]});
        assert.equal(root.children.length,2);
        const section=root.children[1];assert.equal(section.children[0].textContent,'Deine freigeschalteten Helden');assert.equal(section.children[1].textContent,'2 Helden freigeschaltet');
        const cards=section.children[2].children;assert.equal(cards.length,2);assert.equal(cards[0].children[1].children[1].textContent,'Astra');assert.equal(cards[0].children[0].src,'https://example.test/images/website/avatar/astra.png');
        for(const card of cards){const link=card.children[1].children[2];assert.equal(link.textContent,'Held auswählen');assert.equal(link.href,'account.html#avatar');}
        renderSouvenirCollection(root,{avatarRewards:[{title:'Astra',image:'images/website/avatar/astra.png'}]});assert.equal(root.children[1].children[1].textContent,'1 Held freigeschaltet');
    } finally {globalThis.document=previousDocument;globalThis.location=previousLocation;}
});

test('result hero rewards show a supplied reason as plain text and omit missing historical reasons',()=>{
    const previousDocument=globalThis.document,previousLocation=globalThis.location;
    const node=()=>({children:[],className:'',setAttribute(){},append(...items){this.children.push(...items);},querySelector(){return null;},addEventListener(){}});
    globalThis.document={createElement:node};globalThis.location={href:'https://example.test/index.html',origin:'https://example.test'};
    try{
        const card=node();renderSouvenirUnlock(card,[],[{avatarKey:'akuma',title:'Akuma',reason:'2 Hero-Fragen insgesamt ohne Hilfe richtig beantwortet.'},{avatarKey:'old',title:'Alt'}]);
        const rows=card.children[0].children[1].children;
        assert.equal(rows[0].children[0].children[2].className,'souvenir-unlock__reason');
        assert.match(rows[0].children[0].children[2].textContent,/2 Hero-Fragen/);
        assert.equal(rows[1].children[0].children.some(c=>c.className==='souvenir-unlock__reason'),false);
        const found=node();renderSouvenirUnlock(found,[],[{avatarKey:'winterseherin',title:'Winterseherin',rule:'random_drop',reason:'Zufallsfund · 0,05 % Chance je richtiger Antwort.'}]);
        const body=found.children[0].children[1].children[0].children[0];
        assert.equal(body.children[0].textContent,'NEUEN HELDEN ENTDECKT');
        assert.equal(body.children[2].textContent,'Zufallsfund · 0,05 % Chance je richtiger Antwort.');
        assert.equal(body.children[3].textContent,'Held auswählen');
    }finally{globalThis.document=previousDocument;globalThis.location=previousLocation;}
});

test('hero preview separates public registration details from CSRF-protected personal abilities', async () => {
    const previousWindow=globalThis.window;const calls=[];
    globalThis.window={location:{href:'https://example.test/login.html'},sessionStorage:{getItem:()=> 'preview-csrf'}};
    try {
        const service=new UserService({apiUrl:'/api/index.php',fetchFn:async(url,options)=>{calls.push({url:String(url),options});return new Response(JSON.stringify({ok:true,hero:{key:'hero'},items:[]}));}});
        await service.heroPreview('hero');await service.heroPreview('hero',true);
        const publicUrl=new URL(calls[0].url);assert.equal(publicUrl.searchParams.get('action'),'hero-preview');assert.equal(publicUrl.searchParams.get('heroKey'),'hero');assert.notEqual(calls[0].options.method,'POST');
        assert.equal(calls[1].options.method,'POST');assert.equal(calls[1].options.headers['X-Quiz-Hero-CSRF'],'preview-csrf');assert.deepEqual(JSON.parse(calls[1].options.body),{heroKey:'hero'});
    } finally {globalThis.window=previousWindow;}
});

test('ability eligibility distinguishes unanswered swaps, retry helpers and exhausted rounds', () => {
    assert.equal(abilityUseReason({ effect: 'swap' }, {}, 0, false), '');
    assert.notEqual(abilityUseReason({ effect: 'swap' }, {}, 1, false), '');
    assert.equal(abilityUseReason({ effect: 'eliminate' }, {}, 1, false), '');
    assert.equal(abilityUseReason({ effect: 'shield' }, {}, 1, false), '');
    for (const effect of ['swap', 'eliminate', 'shield']) {
        assert.notEqual(abilityUseReason({ effect }, {}, 1, true), '');
        assert.notEqual(abilityUseReason({ effect }, { answeredCorrectly: true }, 1, false), '');
        assert.notEqual(abilityUseReason({ effect }, { skipped: true }, 1, false), '');
    }
});

test('hero reward builder clearly distinguishes cumulative and single-round conditions', () => {
    const rule={target:5,difficulty:'hero',attempts:'first',withoutHelp:true,period:'total'};
    const total=avatarRewardSummary(rule);assert.match(total,/insgesamt/);assert.doesNotMatch(total,/einzigen Questrunde/);assert.match(total,/5 unterschiedliche Hero-Fragen/);assert.match(total,/im ersten Versuch ohne Hilfe durch Heldenfähigkeiten/);
    assert.match(avatarRewardSummary({...rule,target:1}),/insgesamt 1 Hero-Frage/);
    const round=avatarRewardSummary({...rule,period:'round',difficulty:'medium',attempts:'any',withoutHelp:false},'Rom');assert.match(round,/innerhalb einer einzigen Questrunde/);assert.match(round,/schwere Fragen in der Kategorie „Rom“/);assert.match(round,/ersten oder zweiten Versuch/);assert.match(round,/Heldenfähigkeiten erlaubt/);
});

test('quiz ability dialog shows only usable unspent abilities and preserves uncertain retries', () => {
    const abilities=[{id:'eye',effect:'eliminate'},{id:'shield',effect:'shield'},{id:'swap',effect:'swap'}];
    const options={abilities,question:{id:1},attempts:0,used:{}};
    const ids=extra=>abilityDialogItems({...options,...extra}).map(a=>a.id);
    assert.deepEqual(ids({}),['swap']);
    assert.deepEqual(ids({attempts:1}),['eye','shield']);
    assert.deepEqual(ids({attempts:1,used:{swap:true}}),['eye','shield']);
    assert.deepEqual(ids({pendingId:'eye',attempts:1}),['eye']);
    assert.deepEqual(ids({pendingId:'eye',attempts:1,used:{eye:true}}),[]);
    assert.deepEqual(ids({attempts:1,used:{eye:true,shield:true,swap:true}}),[]);
    assert.deepEqual(ids({question:{answeredCorrectly:true}}),[]);
    assert.deepEqual(ids({question:{answeredCorrectly:true},used:{eye:true}}),[]);
    assert.deepEqual(ids({question:{id:1},abilities:[{id:'swap',effect:'swap',swapAvailableIds:[]}]}),[]);
});

test('new effects expose only valid timings and cannot stack on a supported question',()=>{
    const q={answers:['A','B','C','D']};
    assert.equal(abilityUseReason({effect:'focus'},q,0,false),'');
    assert.notEqual(abilityUseReason({effect:'focus'},q,1,false),'');
    assert.notEqual(abilityUseReason({effect:'focus'},{answers:['A','B']},0,false),'');
    assert.equal(abilityUseReason({effect:'lucky'},q,1,false),'');
    assert.notEqual(abilityUseReason({effect:'lucky'},q,0,false),'');
    assert.notEqual(abilityUseReason({effect:'focus'},{...q,abilityApplied:true},0,false),'');
    for(const effect of ['swap','eliminate','shield','focus','lucky'])assert.notEqual(abilityUseReason({effect},{...q,abilityExclusive:true},1,false),'');
});

test('focus caps correct first-attempt and maximum points without inflating the second attempt',()=>{
    const state=new QuizState();state.currentSequence=[{id:1,difficulty:'hero',abilityFocus:true},{id:2,difficulty:'hero',abilityFocus:true}];
    assert.equal(state.registerAttempt(true,'hero'),2);state.nextQuestion();
    assert.equal(state.registerAttempt(false,'hero'),0);assert.equal(state.registerAttempt(true,'hero'),1);
    assert.deepEqual(state.getStats(),{total:2,solved:2,percentage:100,score:3,maxScore:4});
});

test('lucky consolation awards one point for a failed second answer without marking it solved',()=>{
    const state=new QuizState();state.currentSequence=[{id:1,difficulty:'hero',abilityLucky:true}];
    assert.equal(state.registerAttempt(false,'hero'),0);assert.equal(state.registerAttempt(false,'hero'),1);
    assert.equal(state.registerAttempt(false,'hero'),0);assert.equal(state.score,1);assert.equal(state.getStats().solved,0);
    const correct=new QuizState();correct.currentSequence=[{id:2,difficulty:'hero',abilityLucky:true}];correct.registerAttempt(false,'hero');
    assert.equal(correct.registerAttempt(true,'hero'),1);assert.equal(correct.getStats().solved,1);
});

test('shield affects only the supported second attempt and cannot award points twice', () => {
    const state = new QuizState();state.currentSequence = [{ id: 1, difficulty: 'medium', abilityShield: true }, { id: 2, difficulty: 'medium' }];
    state.registerAttempt(false, 'medium');assert.equal(state.registerAttempt(true, 'medium'), 2);
    assert.equal(state.registerAttempt(true, 'medium'), 0);state.nextQuestion();
    state.registerAttempt(false, 'medium');assert.equal(state.registerAttempt(true, 'medium'), 1);
    assert.equal(state.score, 3);
});

test('uncertain ability response retries the identical action before unlocking answers', async () => {
    const state = new QuizState();state.roundId = 'a'.repeat(64);state.currentSequence = [{ id: 1, categoryId: 'rom', difficulty: 'medium', answers: ['A', 'B', 'C', 'D'], correct: 0 }];
    const requests = [], buttons = Array.from({ length: 4 }, () => ({ disabled: false }));let attempt = 0;
    const view = { elements: { answerButtons: buttons }, renderQuestion() {} };
    const service = { getStoredUser: () => null, async useAbility(payload) { requests.push(structuredClone(payload));if (attempt++ === 0) throw Error('Network timeout');return { effect: 'swap', question: { id: 2, answers: ['A', 'B', 'C', 'D'], correct: 0 } }; } };
    const controller = new QuizController({ state, view, userService: service });controller.roundAbilities = [{ id: 'neues-abenteuer', effect: 'swap' }];controller.usedAbilities = {};
    await controller.handleAbility('neues-abenteuer');assert.ok(controller.abilityPending);assert.ok(buttons.every(b => b.disabled));assert.equal(state.currentSequence[0].id, 1);
    await controller.handleAbility();assert.deepEqual(requests[1], requests[0]);assert.equal(controller.abilityPending, null);assert.equal(controller.usedAbilities['neues-abenteuer'], true);assert.equal(state.currentSequence[0].id, 2);assert.ok(buttons.every(b => !b.disabled));
});

test('all three abilities can be used once in the same round without equipment', async () => {
    const state = new QuizState();state.roundId = 'a'.repeat(64);state.currentSequence = [{ id: 1, answers: ['A','B','C','D'], correct: 0, difficulty: 'medium' }];
    const calls = [], buttons = Array.from({ length: 4 }, () => ({ disabled: false }));
    const view = { elements: { answerButtons: buttons }, renderQuestion() {}, renderFeedback() {} };
    const service = { getStoredUser: () => null, async useAbility(payload) { calls.push(payload.abilityId);if (payload.abilityId === 'swap') return { effect: 'swap', question: { id: 2, answers: ['A','B','C','D'], correct: 0, difficulty: 'medium' } };return payload.abilityId === 'blink' ? { effect: 'eliminate', removedAnswer: 2 } : { effect: 'shield' }; } };
    const controller = new QuizController({ state, view, userService: service });controller.roundAbilities = [{id:'swap',effect:'swap'},{id:'blink',effect:'eliminate'},{id:'shield',effect:'shield'}];controller.usedAbilities = {};
    await controller.handleAbility('swap');state.currentSequence[0].selectedAnswers = [1];state.attempts = 1;
    await controller.handleAbility('blink');await controller.handleAbility('shield');
    await controller.handleAbility('blink');await controller.handleAbility('shield');
    assert.deepEqual(calls, ['swap','blink','shield']);assert.deepEqual(state.currentSequence[0].removedAnswers, [2]);assert.equal(state.registerAttempt(true,'medium'),2);assert.equal(Object.keys(controller.usedAbilities).length,3);
});

test('new ability responses disable both removed choices and keep other-question uses available',async()=>{
    const state=new QuizState();state.roundId='a'.repeat(64);state.currentSequence=[{id:1,answers:['A','B','C','D'],correct:0,difficulty:'hero'},{id:2,answers:['A','B','C','D'],correct:0,difficulty:'hero'}];
    const buttons=Array.from({length:4},()=>({disabled:false})),calls=[],feedback=[];
    const view={elements:{answerButtons:buttons},renderFeedback:text=>feedback.push(text)};
    const service={getStoredUser:()=>null,useAbility:async p=>{calls.push(p.abilityId);return p.abilityId==='focus'?{effect:'focus',removedAnswers:[2,3]}:{effect:'lucky'};}};
    const controller=new QuizController({state,view,userService:service});controller.roundAbilities=[{id:'focus',effect:'focus'},{id:'lucky',effect:'lucky'}];
    await controller.handleAbility('focus');assert.deepEqual(state.getCurrentQuestion().removedAnswers,[2,3]);assert.deepEqual(buttons.map(b=>b.disabled),[false,false,true,true]);
    state.registerAttempt(false,'hero');await controller.handleAbility('lucky');assert.deepEqual(calls,['focus']);
    state.registerAttempt(true,'hero');state.nextQuestion();state.registerAttempt(false,'hero');state.getCurrentQuestion().selectedAnswers=[1];
    await controller.handleAbility('lucky');assert.deepEqual(calls,['focus','lucky']);assert.equal(state.getCurrentQuestion().abilityLucky,true);assert.match(feedback.at(-1),/auch bei falscher Antwort/);
});
import { renderQuestionWorldChoices, selectedDirectQuestionWorlds } from '../public/js/admin/question-world-choices.js';

test('question worlds lock inheritance without copying it into direct selections', () => {
    const previousDocument = globalThis.document;
    const element = () => ({ children: [], events: {}, append(...items) { this.children.push(...items); }, addEventListener(name, fn) { this.events[name] = fn; } });
    globalThis.document = { createElement: element, createTextNode: text => text };
    const list = { children: [], replaceChildren(...items) { this.children = items; }, querySelectorAll() { return this.children.map(label => label.children[2]); } };
    const worlds = [{ id: 'italien', title: 'Italien', enabled: true }, { id: 'kunst', title: 'Kunst', enabled: true }];
    try {
        renderQuestionWorldChoices(list, worlds, [], ['italien'], 'Rom');
        assert.equal(list.children[0].children[0].checked, true);
        assert.equal(list.children[0].children[0].disabled, true);
        assert.match(list.children[0].children[1], /Rom/);
        assert.deepEqual(selectedDirectQuestionWorlds(list), []);
        const extra = list.children[1].children[0];
        assert.equal(extra.disabled, false);
        extra.checked = true; extra.events.change();
        assert.deepEqual(selectedDirectQuestionWorlds(list), ['kunst']);
        renderQuestionWorldChoices(list, worlds, selectedDirectQuestionWorlds(list), [], 'Andere Kategorie');
        assert.equal(list.children[0].children[0].checked, false);
        assert.equal(list.children[0].children[0].disabled, false);
        assert.deepEqual(selectedDirectQuestionWorlds(list), ['kunst']);
        renderQuestionWorldChoices(list, worlds, ['italien'], ['italien'], 'Rom');
        assert.deepEqual(selectedDirectQuestionWorlds(list), ['italien']);
        renderQuestionWorldChoices(list, worlds, selectedDirectQuestionWorlds(list), [], 'Andere Kategorie');
        assert.equal(list.children[0].children[0].checked, true);
        assert.equal(list.children[0].children[0].disabled, false);
    } finally { globalThis.document = previousDocument; }
});

test('category world removal respects direct assignments and replacement worlds', () => {
    const category = { id: 'rom', worldIds: ['italien'] };
    const questions = [
        { categoryId: 'rom', directWorldIds: [] },
        { categoryId: 'rom', directWorldIds: ['italien'] },
        { categoryId: 'rom', directWorldIds: ['kunst'] },
        { categoryId: 'florenz', directWorldIds: [] }
    ];
    assert.deepEqual(categoryWorldRemovalImpact(category, [], questions), {
        removedWorldIds: ['italien'], affectedCount: 2, unassignedCount: 1
    });
    assert.equal(categoryWorldRemovalImpact(category, ['kunst'], questions).unassignedCount, 0);
    assert.equal(categoryWorldRemovalImpact(category, ['italien'], questions).affectedCount, 0);
    assert.equal(categoryWorldRemovalImpact(undefined, [], questions).removedWorldIds.length, 0);
});

test('private collection and passport pages use the release asset version', () => {
    const temp=fs.mkdtempSync(path.join(os.tmpdir(),'quiz-hero-asset-version-'));
    try {
        for(const page of ['reisepass.html','souvenirs.html'])fs.copyFileSync(path.resolve('public',page),path.join(temp,page));
        const result=spawnSync(process.execPath,['scripts/apply-asset-version.js','audit-release',temp],{encoding:'utf8'});
        assert.equal(result.status,0,result.stderr);
        for(const page of ['reisepass.html','souvenirs.html']){
            const html=fs.readFileSync(path.join(temp,page),'utf8');
            assert.match(html,/styles\.css\?v=audit-release/);
            assert.match(html,/passport-page\.js\?v=audit-release/);
            assert.doesNotMatch(html,/\?v=dev/);
        }
    }finally{fs.rmSync(temp,{recursive:true,force:true});}
});

test('reward avatars require an entitlement while base avatars stay available', () => {
    const reward={key:'astra',unlockRule:'hero_first_try'};
    assert.equal(isAvatarAvailable({key:'hero'},null),true);
    assert.equal(isAvatarAvailable(reward,null),false);
    assert.equal(isAvatarAvailable(reward,{unlockedAvatarKeys:[]}),false);
    assert.equal(isAvatarAvailable(reward,{unlockedAvatarKeys:['astra']}),true);
    assert.equal(isAvatarAvailable(reward,{unlockedAvatarKeys:['another']}),false);
});

test('souvenir collection orders newest awards first and filters goals and awards together', () => {
    const old = { categoryId: 'rom', rule: 'first_visit', awardedAt: '2026-10-01T10:00:00Z' };
    const recent = { categoryId: 'florenz', rule: 'discover', awardedAt: '2026-10-20T10:00:00Z' };
    const goal = { categoryId: 'rom', rule: 'discover', target: 20, current: 5 };
    const collection = { earned: [old, recent], goals: [goal] };
    assert.deepEqual(souvenirItems(collection).earned, [recent, old]);
    assert.deepEqual(souvenirItems(collection, 'rom'), { earned: [old], goals: [goal] });
    assert.deepEqual(souvenirItems(collection, '', 'discover'), { earned: [recent], goals: [goal] });
    assert.deepEqual(souvenirItems(collection, 'neapel'), { earned: [], goals: [] });
    assert.deepEqual(collection.earned, [old, recent]);
    assert.deepEqual(souvenirItems(), { earned: [], goals: [] });
});

test('collection only includes discovery souvenirs with actual progress', () => {
    const started={rule:'discover',current:5,target:20};
    const goals=[{rule:'first_visit',current:0}, {rule:'discover',current:0,target:20}, started];
    assert.deepEqual(startedSouvenirs({goals}),[started]);
    assert.deepEqual(startedSouvenirs(),[]);
    assert.equal(goals.length,3);
});

test('shared loading notice survives overlapping requests and clears after failures', async () => {
    const previousDocument = globalThis.document;
    const element = () => ({ children: [], setAttribute() {}, append(...items) { this.children.push(...items); } });
    globalThis.document = { createElement: element };
    try {
        const root = element(), loading = createLoadingStatus(root), notice = root.children[0];
        assert.equal(notice.hidden, true);
        const first = loading.begin('Spieler werden geladen …');
        assert.equal(notice.hidden, false);
        assert.equal(notice.children[1].textContent, 'Spieler werden geladen …');
        const second = loading.begin('Souvenirs werden geladen …');
        assert.equal(notice.children[1].textContent, 'Daten werden geladen …');
        first(); first();
        assert.equal(notice.hidden, false);
        assert.equal(notice.children[1].textContent, 'Souvenirs werden geladen …');
        second();
        assert.equal(notice.hidden, true);
        await assert.rejects(loading.track('Daten werden geladen …', async () => { throw new Error('offline'); }), /offline/);
        assert.equal(notice.hidden, true);
        assert.equal(await loading.track('Daten werden geladen …', async () => 42), 42);
        assert.equal(notice.hidden, true);
        assert.equal(root.children.length, 1);
    } finally { globalThis.document = previousDocument; }
});

test('image result metadata excludes account data and rejects impossible results', () => {
    const payload = createResultShare({ score: 8, maxScore: 10, total: 5, solved: 4, label: '  Rom  ', email: 'private@example.test', roundId: 'secret' });
    assert.deepEqual(payload, { score: 8, maxScore: 10, total: 5, solved: 4, label: 'Rom' });
    assert.throws(() => createResultShare({ score: 11, maxScore: 10, total: 5 }));
    assert.throws(() => createResultShare({ score: 1, maxScore: 10, total: 5, solved: 6 }));
    assert.equal(createResultShare({ score: 0, maxScore: 0, total: 1 }).score, 0);
    const result = { score: 8, maxScore: 10, total: 5, label: 'Rom' };
    assert.equal(createResultShare({ ...result, image: 'images/website/kategorie/kategorie-rom-2.png' }).image, 'images/website/kategorie/kategorie-rom-2.png');
    for (const image of ['https://external.test/avatar.png', 'javascript:alert(1)', 'images/../private/config.php']) {
        assert.equal(createResultShare({ ...result, image }).image, undefined);
    }
});

test('image sharing requires file support and handles cancellation and failure', async () => {
    const file = new File(['png'], 'result.png', { type: 'image/png' });
    assert.equal(supportsResultShare(file, {}), false);
    assert.equal(supportsResultShare(file, { share() {} }), false);
    assert.equal(supportsResultShare(file, { share() {}, canShare() { throw Error('blocked'); } }), false);
    assert.equal(await shareResult(file, {}), 'unavailable');
    const browser = { canShare: data => data.files[0] === file, share: async () => { throw { name: 'AbortError' }; } };
    assert.equal(await shareResult(file, browser), 'cancelled');
    browser.share = async () => { throw Error('denied'); };
    assert.equal(await shareResult(file, browser), 'failed');
    let received;
    browser.share = async data => { received = data; };
    assert.equal(await shareResult(file, browser), 'opened');
    assert.deepEqual(received.files, [file]);
    assert.equal(received.url, undefined);
    const invitation = createQuizInvitation({ categoryId: 'rom', total: 5 });
    assert.equal(await shareResult(file, browser, invitation), 'opened');
    assert.deepEqual(received, { files: [file] });
});

test('status feedback scrolls into view and respects reduced motion', () => {
    const previousWindow = globalThis.window;
    let scrollOptions;
    globalThis.window = {
        matchMedia: () => ({ matches: true }),
        requestAnimationFrame: callback => callback()
    };
    try {
        revealStatus({ textContent: 'Gespeichert', scrollIntoView: options => { scrollOptions = options; } });
        assert.deepEqual(scrollOptions, { behavior: 'auto', block: 'start' });
        scrollOptions = undefined;
        revealStatus({ textContent: '   ', scrollIntoView: options => { scrollOptions = options; } });
        assert.equal(scrollOptions, undefined);
    } finally {
        if (previousWindow === undefined) delete globalThis.window;
        else globalThis.window = previousWindow;
    }
});

test('CSS class selectors follow the project BEM convention', () => {
    const { findBemViolations } = createRequire(import.meta.url)('../scripts/check-bem.js');
    assert.deepEqual(findBemViolations(), []);
});

test('form guard retains edits on cancel, restores on discard and guards unload', () => {
    const previous = globalThis.window;
    let unload, accept = false;
    globalThis.window = { addEventListener: (_, callback) => unload = callback, confirm: () => accept };
    try {
        const field = { id: 'question', value: 'original', checked: false };
        const form = { elements: [field], addEventListener() {} };
        const status = {};
        const guard = createFormGuard([form], status);
        field.value = 'changed';
        assert.equal(guard.confirm(), false); assert.equal(field.value, 'changed');
        let prevented = false; unload({ preventDefault() { prevented = true; } }); assert.equal(prevented, true);
        accept = true; assert.equal(guard.confirm(), true); assert.equal(field.value, 'original');
        field.value = 'saved'; guard.clean(form); assert.equal(guard.refresh(), false);
    } finally { globalThis.window = previous; }
});

test('save actions respect changed values, busy locks and keyboard submission without affecting cancel',()=>{
    const events={},submit={disabled:false},cancel={disabled:false};let changed=false,busy=false,prevented=0;
    const form={querySelectorAll:()=>[submit],addEventListener:(name,fn)=>{events[name]=fn;}};
    const state=createSaveButtonState(form,{isChanged:()=>changed,isBlocked:()=>busy});
    assert.equal(submit.disabled,true);assert.equal(cancel.disabled,false);
    events.submit({preventDefault:()=>prevented++,stopImmediatePropagation(){}});assert.equal(prevented,1);
    changed=true;events.input();assert.equal(submit.disabled,false);
    busy=true;state.update();assert.equal(submit.disabled,true);
    busy=false;state.update();assert.equal(submit.disabled,false);
    changed=false;events.change();assert.equal(submit.disabled,true);
});

test('confirmed dialog saves close and reuse one accessible, expiring viewport notice',()=>{
    const previous={document:globalThis.document,setTimeout:globalThis.setTimeout,clearTimeout:globalThis.clearTimeout};
    const timers=new Map();let nextTimer=0,root;
    const node=()=>({children:[],isConnected:false,attributes:{},append(child){child.isConnected=true;this.children.push(child);},setAttribute(k,v){this.attributes[k]=v;}});
    globalThis.document={body:{append(child){root=child;child.isConnected=true;}},querySelector:()=>root,createElement:node};
    globalThis.setTimeout=(fn,ms)=>{assert.equal(ms,4000);timers.set(++nextTimer,fn);return nextTimer;};globalThis.clearTimeout=id=>timers.delete(id);
    try{
        const dialog={open:true,close(){this.open=false;}};completeDialogSave(dialog,'Held gespeichert.');assert.equal(dialog.open,false);
        const notice=root.children[0];assert.equal(notice.textContent,'Held gespeichert.');assert.equal(notice.hidden,false);assert.equal(notice.attributes.role,'status');
        completeDialogSave(dialog,'Bild gespeichert.');assert.equal(root.children.length,1);assert.equal(timers.size,1);assert.equal(notice.textContent,'Bild gespeichert.');
        [...timers.values()][0]();assert.equal(notice.hidden,true);
    }finally{Object.assign(globalThis,previous);}
});

test('form snapshots ignore actions and tag search, track checkbox changes and clean after saving',()=>{
    const previous=globalThis.window;globalThis.window={addEventListener(){},confirm:()=>true};
    try{
        const checkbox={name:'active',type:'checkbox',value:'on',checked:true};
        const tagSearch={id:'tag-search',value:'',dataset:{saveIgnore:'true'}};
        const submit={type:'submit',value:'',disabled:false},events={};
        const form={elements:[checkbox,tagSearch,submit],querySelectorAll:()=>[submit],addEventListener:(name,fn)=>{events[name]=fn;}};
        const guard=createFormGuard([form],{});assert.equal(submit.disabled,true);
        tagSearch.value='Searching';assert.equal(guard.refresh(),false);
        checkbox.checked=false;events.change();assert.equal(submit.disabled,false);
        checkbox.checked=true;events.change();assert.equal(submit.disabled,true);
        checkbox.checked=false;guard.clean(form);assert.equal(submit.disabled,true);
        checkbox.checked=true;assert.equal(guard.confirm(),true);assert.equal(checkbox.checked,false);assert.equal(submit.disabled,true);
    }finally{globalThis.window=previous;}
});

test('a solved question cannot award points twice', () => {
    const state = new QuizState(); state.currentSequence = [{ correct: 0 }];
    assert.equal(state.registerAttempt(true, 'easy'), 2);
    assert.equal(state.registerAttempt(true, 'easy'), 0);
    assert.equal(state.score, 2); assert.equal(state.attempts, 1);
});

test('quiz worlds scope category and topic rounds without duplicating shared questions', () => {
    const state = new QuizState();
    const shared = { id: 1, correct: 0, tag: ['Architektur'], worldIds: ['italien','kunst'] };
    const italian = { id: 2, correct: 0, tag: ['Architektur'], worldIds: ['italien'] };
    const german = { id: 3, correct: 0, tag: ['Architektur'], worldIds: ['deutschland'] };
    state.setData({
        worlds: ['italien','kunst','deutschland'].map(id => ({ id, title: id })).concat({ id:'hidden',enabled:false }),
        categories: [{ id:'rom',questions:[shared,italian] },{ id:'berlin',questions:[german] }],
        tags:[{id:'Architektur',title:'Architektur'}],feedback:{}
    });
    state.selectWorld('kunst');
    assert.deepEqual(state.categories.map(c => c.id), ['rom']);
    assert.equal(state.getAvailableTags().length, 1);
    state.prepareRoundFromTag('Architektur', 'all');
    assert.deepEqual(state.currentSequence.map(q => q.id), [1]);
    state.selectWorld('italien');
    state.prepareRoundFromCategory('rom', 'all');
    assert.deepEqual(state.currentSequence.map(q => q.id).sort(), [1,2]);
    state.selectWorld('deutschland');
    state.prepareRoundFromTag('Architektur', 'all');
    assert.deepEqual(state.currentSequence.map(q => q.id), [3]);
    assert.throws(() => state.selectWorld('hidden'));
    state.resetRound(); assert.equal(state.activeWorldId, 'deutschland');
    assert.equal(state.allCategories[0].questions.length, 2);
});

test('world invitations preserve the quiz scope but no question identities', () => {
    const invitation = createQuizInvitation({ categoryId:'rom', worldId:'kunst', total:5 });
    const params = new URL(invitation.url).searchParams;
    assert.equal(params.get('world'),'kunst');
    assert.equal(new URL(readQuizInvitation(params).url).searchParams.get('world'),'kunst');
    assert.equal(params.has('questionIds'),false);
});

test('authenticated round requests retain the selected quiz world', async () => {
    const service = new UserService({ fetchFn: async () => { throw new Error('Unexpected network'); } });
    let sent;
    service.post = async (action, payload) => { sent = { action, payload }; return { ok:true, roundId:'round', questions:[] }; };
    await service.startRound([1,2], { categoryId:'rom', worldId:'kunst' });
    assert.equal(sent.action,'start-round');
    assert.equal(sent.payload.worldId,'kunst');
    assert.deepEqual(sent.payload.questionIds,[1,2]);
});

test('score feedback reports zero for a wrong answer and one point for a correct second try', () => {
    const state = new QuizState(); state.currentSequence = [{ correct: 0 }];
    assert.equal(state.registerAttempt(false, 'hero'), 0);
    assert.equal(state.registerAttempt(true, 'hero'), 1);
    assert.equal(state.score, 1);
});

test('retry hints follow remaining attempts and cannot award duplicate points', () => {
    for (const difficulty of ['easy', 'medium', 'hero']) {
        for (const correctSecond of [false, true]) {
            const state = new QuizState();
            state.currentSequence = [{ correct: 0, difficulty }];
            const feedback = [];
            const view = {
                markAnswerButton() {}, disableAnswerButton() {}, updateScore() {},
                highlightCorrectAnswer() {}, lockAnswers() {}, renderBackgroundKnowledge() {},
                renderFeedback(message, options) { feedback.push({ message, ...options }); }
            };
            const controller = new QuizController({ state, view });
            controller.pickFeedbackArray = () => ['resolved'];
            controller.pickRandomEntry = entries => entries[0];
            controller.handleAnswerSelected(1);
            assert.equal(feedback[0].canRetry, true);
            assert.match(feedback[0].message, /1 Punkt\./);
            controller.handleAnswerSelected(1);
            assert.equal(feedback.length, 1);
            controller.handleAnswerSelected(correctSecond ? 0 : 2);
            assert.equal(feedback[1].canRetry, false);
            assert.equal(feedback[1].message, 'resolved');
            assert.equal(state.score, correctSecond ? 1 : 0);
            controller.handleAnswerSelected(0);
            assert.equal(feedback.length, 2);
            assert.equal(state.score, correctSecond ? 1 : 0);
        }
    }
});

const question = { question: 'Which?', answers: ['A', 'B', 'C', 'D'], correct: 0, active: true };
const category = { id: 'sample', title: 'Sample', enabled: true, badge: { active: false, text: '' }, questions: [question] };

test('SEO content includes image context, stable citations and escaped editorial fields', () => {
    const { buildCategoryPage } = createRequire(import.meta.url)('../scripts/build-seo-pages.js');
    const html = buildCategoryPage({ category: { ...category, questions: [{ ...question, id: 42, imageUrl: '/images/sample.png', imageAlt: 'An illustration', sourceUrl: 'https://example.test/source', reviewedBy: '<script>alert(1)</script>', reviewedAt: '2026-01-01' }] }, questionCount: 1, relatedCategories: [], seoDescription: 'Test' });
    assert.match(html, /Sample-Quiz: 1 Fragen und Antworten/);
    assert.match(html, /id="frage-42"/);
    assert.match(html, /src="\/images\/sample.png"/);
    assert.match(html, /alt="An illustration" width="1536" height="1024"/);
    assert.match(html, /href="https:\/\/example.test\/source"/);
    assert.ok(!html.includes('<script>alert(1)</script>'));
    const fallback = buildCategoryPage({ category: { ...category, questions: [{ ...question, id: 43, imageUrl: '/images/sample.png' }] }, questionCount: 1, relatedCategories: [], seoDescription: 'Test' });
    assert.match(fallback, /alt="Abbildung zur Frage: Which\?" width="1536" height="1024"/);
});

test('deployment enforces hashed scripts and rejects inline styles', () => {
    const { applyCspHashes } = createRequire(import.meta.url)('../scripts/apply-csp-hashes.js');
    const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'quiz-hero-csp-test-'));
    try {
        fs.writeFileSync(path.join(temp, '.htaccess'), `Header always set Content-Security-Policy "base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'"\nHeader always set Content-Security-Policy-Report-Only "default-src 'self'; script-src 'self' https://www.googletagmanager.com; style-src 'self'; object-src 'none'"\n# Inline script hashes are added to the deploy copy by scripts/apply-csp-hashes.js.\n`);
        fs.writeFileSync(path.join(temp, 'index.html'), '<p style="color: red">Blocked</p><script>{"ok":true}</script>');
        assert.throws(() => applyCspHashes(temp), /Inline-Styles/);
        fs.writeFileSync(path.join(temp, 'index.html'), '<script type="application/ld+json">{"@type":"FAQPage"}</script><script src="/external.js"></script>');
        const hashes = applyCspHashes(temp);
        const config = fs.readFileSync(path.join(temp, '.htaccess'), 'utf8');
        assert.equal(hashes.length, 1);
        assert.ok(config.includes(hashes[0]));
        assert.ok(!config.includes("'unsafe-inline'"));
        assert.ok(!config.includes('Content-Security-Policy-Report-Only'));
        assert.equal((config.match(/Header always set Content-Security-Policy /g) || []).length, 1);
        assert.throws(() => applyCspHashes(temp), /bereits Inline-Hashes/);
    } finally {
        fs.rmSync(temp, { recursive: true, force: true });
    }
});

test('data contracts accept inactive empty badges, reject fractional indices and answer counts', () => {
    assert.deepEqual(validateCategories([category]), []);
    assert.deepEqual(validateTags([{ id: 'Antike', title: 'Antike', badge: { active: false, text: '' } }]), []);
    for (const changed of [{ correct: 0.5 }, { answers: ['A', 'B'] }]) {
        assert.ok(validateCategories([{ ...category, questions: [{ ...question, ...changed }] }]).length);
    }
    assert.ok(validateCategories([{ ...category, badge: { active: true, text: '' } }]).length);
});

test('configured API failures never silently read repository fallback data', async () => {
    let calls = 0;
    const service = new QuizDataService({ apiUrl: '/api', fetchFn: async () => { calls++; return { ok: false, status: 503 }; } });
    await assert.rejects(service.loadAll(), /503/);
    assert.equal(calls, 1);
});

test('revoked sessions clear browser login and logout failures retain the retryable session', async () => {
    let removed = 0;
    globalThis.window = { localStorage: { removeItem: () => removed++ }, sessionStorage: { getItem: () => '', removeItem() {}, setItem() {} } };
    const service = new UserService({ fetchFn: async () => ({ ok: false, status: 401, text: async () => JSON.stringify({ ok: false, code: 'SESSION_EXPIRED' }) }) });
    await assert.rejects(service.getCurrentUser({ id: 1 }), { message: SESSION_EXPIRED_MESSAGE });
    assert.equal(removed, 1);
    const offline = new UserService({ fetchFn: async () => { throw new Error('offline'); } });
    await assert.rejects(offline.logout({ id: 1 }), /offline/);
    assert.equal(removed, 1);
    delete globalThis.window;
});

test('user auth keeps credentials in cookies and sends CSRF only for protected writes', async () => {
    const stored = new Map();
    const calls = [];
    globalThis.window = {
        localStorage: { getItem: key => stored.get(key) || null, setItem: (key, value) => stored.set(key, value), removeItem: key => stored.delete(key) },
        sessionStorage: { getItem: key => stored.get(key) || null, setItem: (key, value) => stored.set(key, value), removeItem: key => stored.delete(key) }
    };
    const fetchFn = async (url, options) => {
        calls.push({ url, options });
        return { ok: true, status: 200, text: async () => JSON.stringify(calls.length === 1
            ? { ok: true, csrfToken: 'csrf-test', user: { id: 7, username: 'hero', token: 'must-not-persist' } }
            : { ok: true }) };
    };
    try {
        const service = new UserService({ fetchFn });
        const user = await service.login({ identifier: 'hero', password: 'secret' });
        await service.saveResult(user, { score: 2, maxScore: 2, solved: 1, total: 1 }, {});
        assert.equal(user.token, undefined);
        assert.ok(!stored.get('quizHeroUser').includes('must-not-persist'));
        assert.equal(calls[0].options.credentials, 'same-origin');
        assert.equal(calls[0].options.headers['X-Quiz-Hero-CSRF'], undefined);
        assert.equal(calls[1].options.headers['X-Quiz-Hero-CSRF'], 'csrf-test');
        assert.deepEqual(JSON.parse(calls[1].options.body), { score: 2, maxScore: 2, solved: 1, total: 1, categoryId: '', tagId: '' });
    } finally { delete globalThis.window; }
});

function build(env) {
    return new Promise(resolve => {
        const child = spawn(process.execPath, ['scripts/build-seo-pages.js'], { cwd: path.resolve(import.meta.dirname, '..'), env: { ...process.env, ...env } });
        let output = '';
        child.stdout.on('data', chunk => output += chunk);
        child.stderr.on('data', chunk => output += chunk);
        child.on('close', code => resolve({ code, output }));
    });
}

test('SEO export fails closed, excludes inactive questions, removes stale generated pages, protects good output', async () => {
    const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'quiz-hero-seo-test-'));
    const fileTransport = process.env.QUIZ_HERO_TEST_EXPORT_FILE === 'true';
    const exportFile = path.join(temp, 'fixture-export.json');
    let status = 200;
    let payload = { ok: true, categories: [{ ...category, questions: [question, { ...question, question: 'Unpublished', active: false }] }] };
    const server = http.createServer((req, res) => {
        assert.equal(req.headers['x-quiz-hero-seo-token'], 'fixture-only');
        res.writeHead(status, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(payload));
    });
    if (!fileTransport) await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    const env = { SITE_URL: 'https://example.test', SEO_SOURCE: 'export', SEO_EXPORT_URL: fileTransport ? '' : `http://127.0.0.1:${server.address().port}/export`, SEO_EXPORT_TOKEN: 'fixture-only', SEO_OUTPUT_DIR: temp, SEO_EXPORT_FILE: fileTransport ? exportFile : '' };
    const runBuild = async (overrides = {}) => {
        if (fileTransport) fs.writeFileSync(exportFile, JSON.stringify(status === 200 ? payload : { ok: false }));
        return build({ ...env, ...overrides });
    };
    try {
        let result = await runBuild();
        assert.equal(result.code, 0, result.output);
        const file = path.join(temp, 'kategorie/sample.html');
        const good = fs.readFileSync(file, 'utf8');
        assert.equal((good.match(/<details\b/g) || []).length, 1);
        assert.ok(!good.includes('Unpublished'));
        fs.writeFileSync(path.join(temp, 'kategorie/removed.html'), 'old generated page');
        const manifestPath = path.join(temp, 'seo-manifest.json');
        const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
        manifest.pages.push({ file: 'removed.html', count: 1 });
        fs.writeFileSync(manifestPath, JSON.stringify(manifest));
        result = await runBuild();
        assert.equal(result.code, 0, result.output);
        assert.ok(!fs.existsSync(path.join(temp, 'kategorie/removed.html')));
        status = 503;
        assert.notEqual((await runBuild()).code, 0);
        assert.equal(fs.readFileSync(file, 'utf8'), good);
        status = 200;
        payload = { ok: true, categories: [] };
        assert.notEqual((await runBuild()).code, 0);
        payload = { ok: true, categories: [{ ...category, id: '../escape' }] };
        assert.notEqual((await runBuild()).code, 0);
        assert.equal(fs.readFileSync(file, 'utf8'), good);
        assert.notEqual((await runBuild(fileTransport ? { SEO_EXPORT_FILE: path.join(temp, 'missing-export.json') } : { SEO_EXPORT_TOKEN: '' })).code, 0);
    } finally {
        if (!fileTransport) await new Promise(resolve => server.close(resolve));
        fs.rmSync(temp, { recursive: true, force: true });
    }
});

test('question counts and unfinished navigation cannot corrupt a round', () => {
    const state = new QuizState();
    for (const value of [-2, '5abc', 0, 1.5, '', null]) assert.throws(() => state.applyCountLimit([1, 2, 3], value));
    assert.deepEqual(state.applyCountLimit([1, 2], '5'), [1, 2]);
    state.currentSequence = [{ correct: 0 }, { correct: 1 }];
    state.nextQuestion();
    assert.equal(state.currentIndex, 0);
    state.registerAttempt(false, 'easy');
    state.registerAttempt(false, 'easy');
    state.nextQuestion();
    assert.equal(state.currentIndex, 1);
});

test('blocked optional storage retains the in-memory profile and cookie session lookup', async () => {
    const previousWindow = globalThis.window;
    globalThis.window = { localStorage: { getItem() { throw Error('blocked'); }, setItem() { throw Error('blocked'); }, removeItem() { throw Error('blocked'); } }, sessionStorage: { getItem() { throw Error('blocked'); }, setItem() { throw Error('blocked'); }, removeItem() { throw Error('blocked'); } } };
    try {
        let calls = 0;
        const user = { id: 42, username: 'hero' };
        const service = new UserService({ fetchFn: async () => { calls++; return { ok: true, text: async () => JSON.stringify({ ok: true, user }) }; } });
        assert.equal((await service.getCurrentUser(null)).id, 42);
        assert.equal(calls, 1);
        assert.equal(service.getStoredUser().id, 42);
        service.clearUser();
        assert.equal(service.getStoredUser(), null);
    } finally { globalThis.window = previousWindow; }
});

test('admin import validation remains independent of DOM and flags duplicate questions', async () => {
    const { validateImportQuestions } = await import('../public/js/admin/import-validation.js');
    const entry = { categoryId: 'rom', question: 'Existing?', answers: ['A','B','C','D'], correct: 0 };
    const result = validateImportQuestions([entry], { questions: [{question:'Existing?'}], categories:[{id:'rom'}] });
    assert.equal(result[0].valid, false);
    assert.ok(result[0].errors.some(error => error.includes('bereits')));
});

test('question imports preserve multiple worlds and warn about the Italy legacy default', async () => {
    const { validateImportQuestions } = await import('../public/js/admin/import-validation.js');
    const context={questions:[],categories:[{id:'rom'}],worlds:[{id:'italien'},{id:'kunst'}]};
    const entry={categoryId:'rom',question:'World example?',answers:['A','B','C','D'],correct:0,worldIds:['italien','kunst','kunst']};
    const result=validateImportQuestions([entry],context)[0];
    assert.equal(result.valid,true);
    assert.deepEqual(result.data.worldIds,['italien','kunst']);
    assert.equal(validateImportQuestions([{...entry,worldIds:[]}],context)[0].valid,false);
    assert.equal(validateImportQuestions([{...entry,worldIds:null}],context)[0].valid,false);
    assert.equal(validateImportQuestions([{...entry,worldIds:['unknown']}],context)[0].valid,false);
    const legacy={...entry};delete legacy.worldIds;
    const legacyResult=validateImportQuestions([legacy],context)[0];
    assert.deepEqual(legacyResult.data.worldIds,['italien']);
    assert.ok(legacyResult.warnings.some(warning=>warning.includes('Italien')));
});

test('question imports inherit category worlds without creating direct duplicates', async () => {
    const { validateImportQuestions } = await import('../public/js/admin/import-validation.js');
    const context={questions:[],categories:[{id:'rom',worldIds:['italien']}],worlds:[{id:'italien'},{id:'kunst'}]};
    const entry={categoryId:'rom',question:'Inherited import?',answers:['A','B','C','D'],correct:0};
    const inherited=validateImportQuestions([entry],context)[0];
    assert.equal(inherited.valid,true);
    assert.deepEqual(inherited.data.worldIds,[]);
    assert.deepEqual(inherited.warnings,[]);
    assert.equal(validateImportQuestions([{...entry,worldIds:[]}],context)[0].valid,true);
    assert.deepEqual(validateImportQuestions([{...entry,worldIds:['kunst']}],context)[0].data.worldIds,['kunst']);
    assert.equal(validateImportQuestions([{...entry,worldIds:null}],context)[0].valid,false);
});


test('CSS design values use central tokens with no unresolved references or cycles', () => {
    const { findCssTokenViolations } = createRequire(import.meta.url)('../scripts/check-css-tokens.js');
    assert.deepEqual(findCssTokenViolations(), []);
    const definitions = path.resolve('styles/abstracts/tokens.css');
    const component = path.resolve('styles/components/example.css');
    const fixtures = new Map([
        [definitions, ':root { --color-white: #fff; --a: var(--b); --b: var(--a); }'],
        [component, '.example { color: #fff; padding: 8px; border-radius: 8px; font-size: 15px; gap: var(--missing); }']
    ]);
    const violations = findCssTokenViolations({ files: [...fixtures.keys()], readFile: file => fixtures.get(file) });
    assert.ok(violations.some(issue => issue.includes('color literal')));
    assert.ok(violations.some(issue => issue.includes('type scale')));
    assert.ok(violations.some(issue => issue.includes('--missing')));
    assert.ok(violations.some(issue => issue.includes('cycle')));
    assert.ok(violations.some(issue => issue.includes('application palette')));
    const palette = path.resolve('styles/themes/app-tokens.css');
    fixtures.set(palette, ':root { --color-white: #fff; }');
    fixtures.set(definitions, ':root { --space-2: 8px; }');
    fixtures.set(component, '.example { color: color-mix(in srgb, var(--color-white) 12%, transparent); gap: var(--space-2); padding: 3px; border-radius: 3px; }');
    assert.deepEqual(findCssTokenViolations({ files: [...fixtures.keys()], readFile: file => fixtures.get(file) }), []);
    fixtures.set(palette, ':root { --color-white: #fff; --color-white: #fff; }');
    assert.ok(findCssTokenViolations({ files: [...fixtures.keys()], readFile: file => fixtures.get(file) }).some(issue => issue.includes('duplicate central token')));
    fixtures.set(palette, ':root { --color-white: #fff; }');
    fixtures.set(definitions, ':root { --color-white: #fff; --space-2: 8px; ' + Array.from({ length: 11 }, (_, i) => `--text-${i}: 1rem;`).join(' ') + ' }');
    assert.ok(findCssTokenViolations({ files: [...fixtures.keys()], readFile: file => fixtures.get(file) }).some(issue => issue.includes('Too many --text-')));
    fixtures.set(definitions, ':root { --color-white: #fff; display: block; }');
    assert.ok(findCssTokenViolations({ files: [...fixtures.keys()], readFile: file => fixtures.get(file) }).some(issue => issue.includes('only declare custom properties')));
    fixtures.set(path.resolve('styles/themes/overrides.css'), '.example { display: block; }');
    assert.ok(findCssTokenViolations({ files: [...fixtures.keys()], readFile: file => fixtures.get(file) }).some(issue => issue.includes('owning modules')));
});

test('friend invitations contain only selection and size, never scores, identities or fixed questions', () => {
    const invitation = createQuizInvitation({ categoryId: 'rom', total: 5, label: 'Rom', score: 20, email: 'private@test.invalid', questions: [1,2] });
    assert.equal(invitation.url, 'https://quiz-hero.de/?category=rom&invite=1&count=5');
    assert.doesNotMatch(JSON.stringify(invitation), /private@|questions|score/);
    assert.equal(invitation.text, 'Du wurdest herausgefordert. 5 Fragen zum Quiz „Rom“. Bist du bereit?');
    const tag = createQuizInvitation({ tagId: 'essen & trinken', total: 3 });
    assert.equal(new URL(tag.url).searchParams.get('tag'), 'essen & trinken');
    for (const count of ['0', '-1', '1.5', 'Infinity', '10001', 'all']) {
        assert.equal(readQuizInvitation(new URLSearchParams('category=rom&invite=1&count=' + count)), null);
    }
    assert.equal(readQuizInvitation(new URLSearchParams('category=rom&count=5')), null);
    assert.equal(createQuizInvitation({ total: 5 }), null);
});

test('opening an invitation offers a fresh round without starting it or taking a question sequence from the URL', () => {
    const oldWindow = globalThis.window;
    let offered, started;
    globalThis.window = { location: { search: '?category=rom&invite=1&count=10' } };
    try {
        const controller = new QuizController({ state: { getCategory: () => ({ enabled: true }), getAvailableCountForSelection: () => 7, selectionLabel: 'Rom' }, view: { renderInvitation: data => { offered = data; } } });
        controller.handleCategorySelected = () => {};
        controller.handleQuestionCountSelected = count => { started = count; };
        controller.applyInitialSelectionFromUrl();
        assert.equal(started, undefined);
        assert.equal(offered.count, 7);
        assert.equal(offered.reduced, true);
        offered.onStart();
        assert.equal(started, 7);
    } finally { globalThis.window = oldWindow; }
});

test('invitations use text sharing even when a browser cannot share images', async () => {
    const invitation = createQuizInvitation({ categoryId: 'rom', total: 5 });
    let received;
    const browser = { canShare: data => !data.files, share: async data => { received = data; } };
    assert.equal(await shareQuizInvitation(invitation, browser), 'opened');
    assert.equal(received.url, invitation.url);
    assert.equal(received.files, undefined);
    assert.equal(await shareQuizInvitation(invitation, {}), 'unavailable');
    browser.share = async () => { throw { name: 'AbortError' }; };
    assert.equal(await shareQuizInvitation(invitation, browser), 'cancelled');
});

test('practice entry waits for confirmation and refreshes unresolved questions before starting', async () => {
    const oldWindow = globalThis.window;
    globalThis.window = { location: { search: '?category=rom&practice=1' } };
    try {
        const state = new QuizState();
        state.setData({ categories: [{ id: 'rom', title: 'Rom', enabled: true, questions: [1,2,3].map(id => ({ id, answers: ['A','B','C','D'], correct: 0, difficulty: 'easy' })) }], tags: [], feedback: {} });
        let offered, submitted, mode, shown = false;
        const service = { getStoredUser: () => ({ id: 1 }), getJourney: async () => ({ practice: [{ id: 'rom', count: 2 }] }), startRound: async (ids, context) => { submitted = context; return { roundId: 'practice-round', questions: [state.getCategory('rom').questions[1]], isPractice: true }; } };
        const view = { renderInvitation: data => { offered = data; }, renderQuizSelectionLabel: () => {}, renderRoundMode: value => { mode = value; }, showQuiz: () => { shown = true; }, updateScore: () => {}, showLoadingMessage: message => { throw new Error(message); } };
        const controller = new QuizController({ state, view, userService: service });
        controller.handleCategorySelected = () => { state.activeCategoryId = 'rom'; state.selectionLabel = 'Rom'; };
        controller.renderCurrentQuestion = () => {};
        await controller.applyInitialSelectionFromUrl();
        assert.equal(submitted, undefined);
        assert.equal(offered.practice, true); assert.equal(offered.count, 2);
        await offered.onStart();
        assert.equal(submitted.practice, true); assert.equal(mode, true); assert.deepEqual(state.currentSequence.map(question => question.id), [2]); assert.equal(shown, true);
        assert.equal(state.roundId, 'practice-round');
    } finally { globalThis.window = oldWindow; }
});

test('practice cannot start anonymously or with an empty current mistake list', async () => {
    const oldWindow = globalThis.window;
    globalThis.window = { location: { search: '?category=rom&practice=1' } };
    try {
        for (const user of [null, { id: 1 }]) {
            let status, offered = false;
            const controller = new QuizController({ state: { getCategory: () => ({ enabled: true }) }, view: { showCategories: () => {}, renderUserStatus: message => { status = message; }, renderInvitation: () => { offered = true; } }, userService: { getStoredUser: () => user, getJourney: async () => ({ practice: [] }) } });
            controller.handleCategorySelected = () => {};
            await controller.applyInitialSelectionFromUrl();
            assert.equal(offered, false); assert.ok(status);
        }
    } finally { globalThis.window = oldWindow; }
});

test('practice completion preserves the saved submission for retry and returns to passport', async () => {
    const oldWindow = globalThis.window;
    let destination;
    globalThis.window = { location: { assign: url => { destination = url; } } };
    try {
        const state = new QuizState();
        state.currentSequence = [{ id: 2, correct: 0, answeredCorrectly: true, selectedAnswers: [0], difficulty: 'easy' }];
        state.activeCategoryId = 'rom'; state.selectionLabel = 'Rom'; state.score = 2; state.roundId = 'saved-round';
        const submissions = [];
        let actions;
        const controller = new QuizController({ state, view: { showResultModal: (stats, user, value) => { actions = value; }, showCategories: () => {} }, userService: { getStoredUser: () => ({ id: 1 }), saveResult: async (user, stats, context) => { submissions.push(JSON.stringify(context)); if (submissions.length === 1) throw new Error('Verbindungsfehler'); } } });
        controller.currentRoundIsPractice = true;
        controller.clearSelectionFromUrl = () => {};
        controller.handleNextQuestion();
        assert.equal(actions.practice, true);
        assert.equal(state.currentSequence.length, 0);
        assert.match(await actions.saveStatus, /Verbindungsfehler/);
        assert.equal(await actions.retrySave(), null);
        assert.equal(submissions[0], submissions[1]);
        actions.onOverview(); assert.equal(destination, 'reisepass.html');
    } finally { globalThis.window = oldWindow; }
});

test('passport recommendations use saved visits and keep archived history without claiming question mastery', () => {
    const visited = { kind: 'category', id: 'rom', title: 'Rom', available: true, rounds: 3, lastPlayed: '2026-10-18T12:00:00Z' };
    const unplayed = { kind: 'category', id: 'florenz', title: 'Florenz', available: true, rounds: 0, lastPlayed: null };
    const archived = { kind: 'category', id: 'old', title: 'Altes Quiz', available: false, rounds: 2, lastPlayed: '2026-10-19T12:00:00Z' };
    const data = { summary: { rounds: 5, categories: 2, topics: 0 }, selections: [unplayed, archived, visited], recent: [{ selectionKey: 'category:old', score: 1 }] };
    const model = buildPassportModel(data);
    assert.equal(model.next.id, 'rom'); assert.equal(model.discover.id, 'florenz');
    assert.equal(selectionUrl(archived), null);
    assert.equal(selectionUrl({ ...visited, id: 'rom & antike' }), 'index.html?category=rom+%26+antike');
    assert.equal(model.stations.length, 2);
    assert.deepEqual(model.stations.map(item => item.id), ['rom', 'florenz']);
    assert.equal(passportDate('invalid'), 'Datum unbekannt');
    const empty = buildPassportModel({ summary: { rounds: 0 }, selections: [unplayed], recent: [] });
    assert.equal(empty.next.id, 'florenz');
});

test('passport stations rank by completed rounds then German title, independently of next adventure', () => {
    const selection = (id, title, rounds, lastPlayed, available = true) => ({ kind: 'category', id, title, rounds, lastPlayed, available });
    const model = buildPassportModel({ summary: {}, recent: [], selections: [
        selection('rom', 'Rom', 3, '2026-10-18'), selection('neapel', 'Neapel', 8, '2026-10-10'),
        selection('antike', 'Antike', 3, '2026-10-09'), selection('archiv', 'Archiv', 99, '2026-10-19', false),
    ] });
    assert.deepEqual(model.stations.map(item => item.id), ['neapel', 'antike', 'rom']);
    assert.equal(model.next.id, 'rom');
});

test('difficulty cards show sample size and distinguish missing data from zero percent', () => {
    const cards = difficultySuccessCards({ easy: { percent: 82, total: 100 }, medium: { percent: 0, total: 1 } });
    assert.deepEqual(cards.map(card => card.percent), ['82 %', '0 %', '–']);
    assert.deepEqual(cards.map(card => card.count), ['100 Fragen', '1 Frage', '0 Fragen']);
    assert.deepEqual(cards.map(card => card.label), ['Normal', 'Schwer', 'Hero']);
    assert.deepEqual(difficultySuccessCards().map(card => card.count), ['0 Fragen', '0 Fragen', '0 Fragen']);
});

test('account menu exposes guest access or account and passport links without personal data', () => {
    assert.deepEqual(accountMenuLinks(null), [{ label: 'Login', href: 'login.html' }, { label: 'Registrieren', href: 'login.html?view=register' }]);
    const links = accountMenuLinks({ id: 7, username: 'Private name', email: 'private@example.test' });
    assert.deepEqual(links, [{ label: 'Mein Konto', href: 'account.html' }, { label: 'Reisepass', href: 'reisepass.html' }, { label: 'Souvenirs', href: 'souvenirs.html' }]);
    assert.doesNotMatch(JSON.stringify(links), /private|Private/);
    assert.deepEqual(accountMenuLinks({}), accountMenuLinks(null));
});
