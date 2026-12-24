import assert from 'node:assert/strict';
import { test } from 'node:test';
import { normalize, screen } from '../lib/screen.ts';

const flagsOf = (story: string) => {
    const result = screen('A title', normalize(story));
    assert.notEqual(result.outcome, 'reject', `should not be rejected: ${story}`);
    return result.outcome === 'reject' ? [] : result.flags;
};

test('an ordinary story passes with no flags', () => {
    const result = screen('The Lie I Kept Up', "I told everyone at work I ran the marathon. I took the bus and bought the medal online.");
    assert.deepEqual(result, { outcome: 'ok', flags: [], help: null });
});

test('anything that traces a person is refused', () => {
    for (const story of [
        'Write to him at someone@example.com and tell him.',
        'Her number is (555) 010-1234 if you want to call.',
        'Call 555-010-1234 tonight.',
        'His social is 000-12-3456, look it up.',
        'It is all on www.example.com for anyone to see.',
        'Go and look at @some_person right now.',
        'She lives at 12 Example Street with the kids.',
    ]) {
        assert.equal(screen('A title', normalize(story)).outcome, 'reject', story);
    }
});

test('amounts, years and times are not mistaken for contact details', () => {
    for (const story of [
        'I took $1,500,000 over ten years and nobody noticed.',
        'Between 2010 and 2019 I lied about 300 invoices.',
        'It happened at 11.30 on 12/04/2019, in the car park.',
    ]) {
        assert.notEqual(screen('A title', story).outcome, 'reject', story);
    }
});

test('a writer who is under 18 is turned away', () => {
    for (const story of ["I'm 15 and nobody knows.", 'I am 12 years old.', 'im 16. i did it', 'I’m only 17, please help.', 'I am in middle school.']) {
        assert.equal(screen('A title', normalize(story)).outcome, 'reject', story);
    }
});

test('an adult looking back, or using a small number, is not turned away', () => {
    for (const story of ['When I was 15 I stole a car.', "I'm 35 and I still think about it.", "I'm 5 and a half weeks pregnant.", "I'm 10 minutes from telling them."]) {
        assert.notEqual(screen('A title', normalize(story)).outcome, 'reject', story);
    }
});

test('a story about self-harm is held and answered with help', () => {
    const result = screen('A title', normalize('Some nights I don’t want to be here anymore.'));
    assert.deepEqual(result, { outcome: 'hold', flags: ['self-harm'], help: 'self-harm' });
});

test('self-harm help comes first when a story raises several things', () => {
    const result = screen('A title', 'I want to die. I am going to kill him.');
    assert.equal(result.outcome === 'hold' && result.help, 'self-harm');
});

test('a story that is turned away still brings up help', () => {
    for (const story of [
        "I'm 16 and I want to die.",
        'I am in middle school and I keep cutting myself.',
        'I want to die. Call me at 555-010-1234.',
        'Write to me at someone@example.com before I kill myself.',
    ]) {
        const result = screen('A title', normalize(story));
        assert.equal(result.outcome, 'reject', story);
        assert.equal(result.help, 'self-harm', story);
    }
    assert.equal(screen('A title', "I'm 15 and nobody knows.").help, null);
});

test('children are flagged, and abuse only when both are in one sentence', () => {
    assert.deepEqual(flagsOf('The kids were asleep. I slept with the neighbour.'), ['minor']);
    assert.deepEqual(flagsOf('My uncle abused me when I was a child.'), ['child-safety']);
});

test('threats are held, everyday phrases are not', () => {
    assert.deepEqual(flagsOf('I am going to kill him on Friday.'), ['violence']);
    assert.deepEqual(flagsOf('My mother is going to kill me when she finds out.'), []);
});

test('something that reads like a full name is held for a person to check', () => {
    assert.deepEqual(flagsOf('I still owe my old boss Example Person an apology.'), ['possible-name']);
    assert.deepEqual(flagsOf('We never told Dr. Example the truth.'), ['possible-name']);
});

test('hidden characters cannot be used to slip past the checks', () => {
    assert.equal(screen('A title', normalize('Mail some\u200Bone@exa\u200Bmple.com now')).outcome, 'reject');
});
