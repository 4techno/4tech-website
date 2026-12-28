import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { initializeTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing';
import { doc, collection, collectionGroup, query, orderBy, getDoc, getDocs, setDoc, updateDoc, deleteDoc, serverTimestamp, Timestamp, setLogLevel } from 'firebase/firestore';

const projectId = 'demo-fourtech-portal-security';
const host = '127.0.0.1', port = 8187;
if (process.env.FIRESTORE_EMULATOR_HOST !== `${host}:${port}`) throw new Error('Only the local Firestore emulator is permitted.');
setLogLevel('silent');
const sourceRulesPath = resolve('../../firestore.rules');
const rules = await readFile(sourceRulesPath, 'utf8');
const sourceStorageRulesPath = resolve('../../storage.rules');
const storageRules = await readFile(sourceStorageRulesPath, 'utf8');
const storageEnabled = process.env.FIREBASE_STORAGE_EMULATOR_HOST === `${host}:9197`;
if (process.env.FIREBASE_STORAGE_EMULATOR_HOST && !storageEnabled) throw new Error('Only the local Storage emulator on port 9197 is permitted.');
const hash = value => createHash('sha256').update(value).digest('hex');
const report = { projectId, emulator: `${host}:${port}`, sourceRulesPath, rulesSha256: hash(rules), sourceStorageRulesPath, storageRulesSha256: hash(storageRules), storageEmulator: storageEnabled ? `${host}:9197` : null, startedAt: new Date().toISOString(), productionUsersCreated: false, emailSent: false, tests: [] };
let env;
try {
  env = await initializeTestEnvironment({ projectId, firestore: { host, port, rules }, ...(storageEnabled ? { storage: { host, port: 9197, rules: storageRules } } : {}) });
  await env.clearFirestore();
  const context = (uid, claims = {}) => env.authenticatedContext(uid, { email: uid === 'founder' ? 'mohammedvashir75@gmail.com' : `${uid}@example.invalid`, email_verified: true, ...claims }).firestore();
  const alice = context('alice'), bob = context('bob'), owner = context('founder', { owner: true });
  const unverified = context('unverified', { email_verified: false });
  const unverifiedOwner = context('founder', { owner: true, email_verified: false });
  const stringOwner = context('fake-owner', { owner: 'true' });
  const wrongEmailOwner = context('different-founder', { owner: true });
  const anonymous = env.unauthenticatedContext().firestore();
  const past = Timestamp.fromMillis(Date.now() - 86400000);
  const future = Timestamp.fromMillis(Date.now() + 86400000);
  const requestData = () => ({ title: 'Embedded controller prototype', category: 'Startup prototyping', timeline: 'Next month', details: 'An integrated sensor and robotics prototype for evaluation.', status: 'Submitted', createdAt: serverTimestamp() });
  const requestRef = (db, uid = 'alice', id = 'r1') => doc(db, 'users', uid, 'requests', id);
  const quoteRef = (db, id = 'q1', uid = 'alice') => doc(requestRef(db, uid), 'quotes', id);
  const quoteData = () => ({ title: 'Prototype development', scope: 'Design and implement the agreed embedded prototype.', terms: 'Scope and payment milestones require written confirmation.', amountPaise: 250000, currency: 'INR', status: 'Sent', validUntil: future, createdAt: serverTimestamp(), respondedAt: null });
  const notificationData = () => ({ title: 'Project update', body: 'Prototype work has begun.', requestId: 'r1', read: false, createdAt: serverTimestamp() });
  await env.withSecurityRulesDisabled(async context => {
    const admin = context.firestore();
    for (const uid of ['alice', 'bob', 'unverified']) await setDoc(requestRef(admin, uid), { ...requestData(), createdAt: past });
    for (const id of ['q1', 'accept', 'decline', 'tamper', 'timestamp', 'replay']) await setDoc(quoteRef(admin, id), { ...quoteData(), createdAt: past });
    await setDoc(quoteRef(admin, 'expired'), { ...quoteData(), createdAt: past, validUntil: past });
    await setDoc(quoteRef(admin, 'answered'), { ...quoteData(), createdAt: past, status: 'Accepted', respondedAt: past });
    await setDoc(doc(admin, 'users', 'alice', 'notifications', 'n1'), { ...notificationData(), createdAt: past });
    await setDoc(doc(admin, 'private', 'secret'), { value: 'private' });
  });
  let sequence = 0;
  const test = async (name, allowed, action) => {
    try {
      await (allowed ? assertSucceeds(action()) : assertFails(action()));
      report.tests.push({ name, expectation: allowed ? 'allow' : 'deny', result: 'passed' });
      console.log(`PASS ${name}`);
    } catch (error) {
      report.tests.push({ name, expectation: allowed ? 'allow' : 'deny', result: 'failed', error: String(error?.message || error) });
      console.error(`FAIL ${name}: ${error?.message || error}`);
    }
  };
  for (const collectionName of ['visitorSessions', 'visitorDays', 'authEvents']) {
    await test('Owner can read ' + collectionName, true, () => getDocs(collection(owner, collectionName)));
    for (const [role, db] of [['anonymous', anonymous], ['customer', alice], ['unverified owner', unverifiedOwner], ['owner claim with different email', wrongEmailOwner]]) {
      await test(role + ' cannot read ' + collectionName, false, () => getDocs(collection(db, collectionName)));
    }
    for (const [role, db] of [['owner', owner], ['customer', alice], ['anonymous', anonymous]]) {
      await test(role + ' cannot forge ' + collectionName, false, () => setDoc(doc(db, collectionName, 'forged'), { views: 10000, displayName: 'Forged visitor', createdAt: serverTimestamp() }));
    }
  }
  await test('Owner can query quotations for orders', true, () => getDocs(query(collectionGroup(owner, 'quotes'), orderBy('createdAt', 'desc'))));
  await test('Customer cannot query all customer quotations', false, () => getDocs(query(collectionGroup(alice, 'quotes'), orderBy('createdAt', 'desc'))));

  const workbenchRef = (db, id = 'trace', uid = 'alice') => doc(db, 'users', uid, 'workbench', id);
  const workbenchData = () => ({ kind: 'observe', title: 'Bench trace', payload: JSON.stringify({ csv: 'time,value\n0,1\n1,2' }), schemaVersion: 1, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
  await test('Workbench verified customer creates own record', true, () => setDoc(workbenchRef(alice), workbenchData()));
  await test('Workbench customer reads own record', true, () => getDoc(workbenchRef(alice)));
  await test('Workbench customer lists own recent records', true, () => getDocs(query(collection(alice, 'users', 'alice', 'workbench'), orderBy('updatedAt', 'desc'))));
  for (const [label, db] of [['anonymous', anonymous], ['different customer', bob], ['founder', owner]]) {
    await test('Workbench ' + label + ' cannot read another account record', false, () => getDoc(workbenchRef(db)));
    await test('Workbench ' + label + ' cannot list another account records', false, () => getDocs(collection(db, 'users', 'alice', 'workbench')));
    await test('Workbench ' + label + ' cannot create another account record', false, () => setDoc(workbenchRef(db, 'forged'), workbenchData()));
    await test('Workbench ' + label + ' cannot update another account record', false, () => updateDoc(workbenchRef(db), { title: 'Changed', updatedAt: serverTimestamp() }));
    await test('Workbench ' + label + ' cannot delete another account record', false, () => deleteDoc(workbenchRef(db)));
  }
  await test('Workbench unverified account cannot read own record', false, () => getDoc(workbenchRef(unverified, 'trace', 'unverified')));
  await test('Workbench unverified account cannot write own record', false, () => setDoc(workbenchRef(unverified, 'trace', 'unverified'), workbenchData()));
  await test('Workbench founder cannot query all user records', false, () => getDocs(collectionGroup(owner, 'workbench')));
  for (const [label, patch] of [['kind', { kind: 'owner' }], ['schema version', { schemaVersion: 2 }], ['string schema', { schemaVersion: '1' }], ['empty title', { title: '' }], ['long title', { title: 'x'.repeat(121) }], ['long payload', { payload: 'x'.repeat(48001) }], ['object payload', { payload: {} }], ['creation time', { createdAt: past }], ['update time', { updatedAt: past }], ['extra fields', { owner: true }]]) {
    await test('Workbench rejects invalid ' + label, false, () => setDoc(workbenchRef(alice, 'invalid-' + label.replaceAll(' ', '-')), { ...workbenchData(), ...patch }));
  }
  await test('Workbench customer updates record content', true, () => updateDoc(workbenchRef(alice), { title: 'Revised trace', payload: JSON.stringify({ csv: 'time,value\n0,2\n1,3' }), updatedAt: serverTimestamp() }));
  await test('Workbench creation timestamp is immutable', false, () => updateDoc(workbenchRef(alice), { createdAt: serverTimestamp(), updatedAt: serverTimestamp() }));
  await test('Workbench kind is immutable', false, () => updateDoc(workbenchRef(alice), { kind: 'deploy', updatedAt: serverTimestamp() }));
  await test('Workbench customer deletes own record', true, () => deleteDoc(workbenchRef(alice)));

  const createRequest = (db, patch = {}, uid = 'alice') => setDoc(requestRef(db, uid, `new-${++sequence}`), { ...requestData(), ...patch });

  await test('Verified customer can create their enquiry', true, () => createRequest(alice));
  await test('Customer can read their own enquiry', true, () => getDoc(requestRef(alice)));
  await test('Customer can query their own enquiries', true, () => getDocs(query(collection(alice, 'users', 'alice', 'requests'), orderBy('createdAt', 'desc'))));
  await test('Anonymous read denied', false, () => getDoc(requestRef(anonymous)));
  await test('Anonymous creation denied', false, () => createRequest(anonymous));
  await test('Cross-customer read denied', false, () => getDoc(requestRef(bob)));
  await test('Cross-customer list denied', false, () => getDocs(collection(bob, 'users', 'alice', 'requests')));
  await test('Cross-customer creation denied', false, () => createRequest(bob));
  await test('Unverified creation denied', false, () => createRequest(unverified, {}, 'unverified'));
  await test('Customer broad enquiries query denied', false, () => getDocs(collectionGroup(alice, 'requests')));
  await test('Owner can query all enquiries', true, () => getDocs(query(collectionGroup(owner, 'requests'), orderBy('createdAt', 'desc'))));
  await test('String-valued owner claim denied', false, () => getDoc(requestRef(stringOwner)));
  await test('Unverified owner claim denied', false, () => getDoc(requestRef(unverifiedOwner)));
  await test('Customer cannot forge initial status', false, () => createRequest(alice, { status: 'Completed' }));
  await test('Customer cannot add owner claim field to enquiry', false, () => createRequest(alice, { owner: true }));
  await test('Customer cannot choose creation timestamp', false, () => createRequest(alice, { createdAt: past }));
  await test('Too short enquiry title denied', false, () => createRequest(alice, { title: 'ab' }));
  await test('Too long enquiry details denied', false, () => createRequest(alice, { details: 'x'.repeat(6001) }));
  await test('Invalid enquiry field type denied', false, () => createRequest(alice, { category: 100 }));
  await test('Customer cannot change project status', false, () => updateDoc(requestRef(alice), { status: 'Completed', updatedAt: serverTimestamp() }));
  await test('Customer cannot delete enquiry', false, () => deleteDoc(requestRef(alice)));
  await test('Unrelated collection read denied', false, () => getDoc(doc(alice, 'private', 'secret')));
  await test('Customer cannot self-assign role document', false, () => setDoc(doc(alice, 'users', 'alice'), { owner: true }));

  const profile = (db, uid = 'alice') => doc(db, 'users', uid);
  const profileData = () => ({ displayName: 'Alice Customer', email: 'alice@example.invalid', updatedAt: serverTimestamp() });
  await test('Customer can save own verified profile', true, () => setDoc(profile(alice), profileData()));
  await test('Customer profile email must match token', false, () => setDoc(profile(alice), { ...profileData(), email: 'founder@example.invalid' }));
  await test('Customer profile cannot contain owner role', false, () => setDoc(profile(alice), { ...profileData(), owner: true }));
  await test('Cross-customer profile read denied', false, () => getDoc(profile(bob)));
  await test('Cross-customer profile write denied', false, () => setDoc(profile(bob), profileData()));
  await test('Verified owner can read customer profile', true, () => getDoc(profile(owner)));
  const statusData = () => ({ status: 'In progress', updateMessage: 'Prototype milestone has started.', updatedAt: serverTimestamp() });
  await test('Owner can update project status and message', true, () => updateDoc(requestRef(owner), statusData()));
  await test('Owner cannot use unknown workflow status', false, () => updateDoc(requestRef(owner), { ...statusData(), status: 'Paid' }));
  await test('Owner cannot rewrite customer enquiry details', false, () => updateDoc(requestRef(owner), { ...statusData(), details: 'Unexpectedly replaced customer scope.' }));
  await test('Owner cannot use client selected update time', false, () => updateDoc(requestRef(owner), { ...statusData(), updatedAt: past }));
  const updateRef = (db, id = `u-${++sequence}`, uid = 'alice', rid = 'r1') => doc(requestRef(db, uid, rid), 'updates', id);
  const updateData = () => ({ status: 'In progress', message: 'The controller integration milestone has started.', createdAt: serverTimestamp() });
  await test('Owner can create immutable project timeline entry', true, () => setDoc(updateRef(owner, 'u1'), updateData()));
  await test('Customer can read own project timeline', true, () => getDoc(updateRef(alice, 'u1')));
  await test('Cross-customer timeline read denied', false, () => getDoc(updateRef(bob, 'u1')));
  await test('Customer timeline creation denied', false, () => setDoc(updateRef(alice), updateData()));
  await test('Owner orphan timeline entry denied', false, () => setDoc(updateRef(owner, 'orphan', 'alice', 'missing'), updateData()));
  await test('Owner timeline mutation denied', false, () => updateDoc(updateRef(owner, 'u1'), { message: 'Replacing history.' }));
  await test('Owner timeline deletion denied', false, () => deleteDoc(updateRef(owner, 'u1')));

  const createQuote = (db, patch = {}, rid = 'r1') => setDoc(doc(requestRef(db, 'alice', rid), 'quotes', `new-${++sequence}`), { ...quoteData(), ...patch });
  await test('Owner can create valid quote in integer paise', true, () => createQuote(owner));
  await test('Quote minimum amount accepted', true, () => createQuote(owner, { amountPaise: 100 }));
  await test('Quote maximum amount accepted', true, () => createQuote(owner, { amountPaise: 1000000000 }));
  await test('Quote below minimum denied', false, () => createQuote(owner, { amountPaise: 99 }));
  await test('Quote negative amount denied', false, () => createQuote(owner, { amountPaise: -100 }));
  await test('Quote zero amount denied', false, () => createQuote(owner, { amountPaise: 0 }));
  await test('Quote fractional paise denied', false, () => createQuote(owner, { amountPaise: 100.5 }));
  await test('Quote string amount denied', false, () => createQuote(owner, { amountPaise: '250000' }));
  await test('Quote amount above limit denied', false, () => createQuote(owner, { amountPaise: 1000000001 }));
  await test('Quote non INR currency denied', false, () => createQuote(owner, { currency: 'USD' }));
  await test('Quote cannot initially be accepted', false, () => createQuote(owner, { status: 'Accepted' }));
  await test('Quote cannot prepopulate response time', false, () => createQuote(owner, { respondedAt: past }));
  await test('Expired new quote denied', false, () => createQuote(owner, { validUntil: past }));
  await test('Quote beyond maximum validity denied', false, () => createQuote(owner, { validUntil: Timestamp.fromMillis(Date.now() + 368 * 86400000) }));
  await test('Quote invalid expiry type denied', false, () => createQuote(owner, { validUntil: 'tomorrow' }));
  await test('Quote fabricated creation timestamp denied', false, () => createQuote(owner, { createdAt: past }));
  await test('Quote extra checkout URL field denied', false, () => createQuote(owner, { paymentUrl: 'https://example.invalid' }));
  await test('Owner cannot quote missing enquiry', false, () => createQuote(owner, {}, 'missing'));
  await test('Customer cannot create quote', false, () => createQuote(alice));
  await test('Owner claim string cannot create quote', false, () => createQuote(stringOwner));
  await test('Unverified owner cannot create quote', false, () => createQuote(unverifiedOwner));
  await test('Customer can read own quote', true, () => getDoc(quoteRef(alice)));
  await test('Cross-customer quote read denied', false, () => getDoc(quoteRef(bob)));
  await test('Customer can accept valid quote', true, () => updateDoc(quoteRef(alice, 'accept'), { status: 'Accepted', respondedAt: serverTimestamp() }));
  await test('Customer can decline valid quote', true, () => updateDoc(quoteRef(alice, 'decline'), { status: 'Declined', respondedAt: serverTimestamp() }));
  await test('Customer cannot change quote amount during response', false, () => updateDoc(quoteRef(alice, 'tamper'), { status: 'Accepted', amountPaise: 100, respondedAt: serverTimestamp() }));
  await test('Customer cannot fabricate quote response time', false, () => updateDoc(quoteRef(alice, 'timestamp'), { status: 'Accepted', respondedAt: past }));
  await test('Customer cannot accept expired quote', false, () => updateDoc(quoteRef(alice, 'expired'), { status: 'Accepted', respondedAt: serverTimestamp() }));
  await test('Customer cannot reverse accepted quote', false, () => updateDoc(quoteRef(alice, 'answered'), { status: 'Declined', respondedAt: serverTimestamp() }));
  await test('Customer first quote response succeeds', true, () => updateDoc(quoteRef(alice, 'replay'), { status: 'Accepted', respondedAt: serverTimestamp() }));
  await test('Customer repeated quote acceptance denied', false, () => updateDoc(quoteRef(alice, 'replay'), { status: 'Accepted', respondedAt: serverTimestamp() }));
  await test('Cross-customer quote response denied', false, () => updateDoc(quoteRef(bob), { status: 'Accepted', respondedAt: serverTimestamp() }));
  await test('Owner cannot accept on customer behalf', false, () => updateDoc(quoteRef(owner), { status: 'Accepted', respondedAt: serverTimestamp() }));
  await test('Owner cannot rewrite sent quote amount', false, () => updateDoc(quoteRef(owner), { amountPaise: 800000 }));
  await test('Owner cannot delete sent quote', false, () => deleteDoc(quoteRef(owner)));
  await test('Customer cannot invent paid status', false, () => updateDoc(quoteRef(alice), { status: 'Paid', respondedAt: serverTimestamp() }));

  const notificationRef = (db, id = 'n1', uid = 'alice') => doc(db, 'users', uid, 'notifications', id);
  const createNotification = (db, patch = {}) => setDoc(notificationRef(db, `n-${++sequence}`), { ...notificationData(), ...patch });
  await test('Owner can create customer notification', true, () => createNotification(owner));
  await test('Customer can read own notification', true, () => getDoc(notificationRef(alice)));
  await test('Cross-customer notification read denied', false, () => getDoc(notificationRef(bob)));
  await test('Customer cannot create notification', false, () => createNotification(alice));
  await test('Owner cannot notify nonexistent enquiry', false, () => createNotification(owner, { requestId: 'missing' }));
  await test('Owner cannot notify already read', false, () => createNotification(owner, { read: true }));
  await test('Owner cannot add email dispatch fields', false, () => createNotification(owner, { email: 'arbitrary@example.invalid' }));
  await test('Customer can mark notification read', true, () => updateDoc(notificationRef(alice), { read: true }));
  await test('Customer cannot alter notification body', false, () => updateDoc(notificationRef(alice), { read: true, body: 'Modified notice.' }));
  await test('Customer cannot mark notification unread', false, () => updateDoc(notificationRef(alice), { read: false }));
  await test('Cross-customer notification mutation denied', false, () => updateDoc(notificationRef(bob), { read: true }));
  await test('Owner cannot alter notification read state', false, () => updateDoc(notificationRef(owner), { read: true }));
  await test('Customer cannot read mail delivery log', false, () => getDoc(doc(alice, 'mailDeliveries', 'message')));
  await test('Owner cannot write mail delivery log', false, () => setDoc(doc(owner, 'mailDeliveries', 'message'), { status: 'sent' }));
  const preferencesRef = (db, id = 'notifications', uid = 'alice') => doc(db, 'users', uid, 'preferences', id);
  const preferencesData = () => ({ emailEnabled: true, updatedAt: serverTimestamp() });
  await test('Customer can opt in to email notifications', true, () => setDoc(preferencesRef(alice), preferencesData()));
  await test('Customer can opt out of email notifications', true, () => setDoc(preferencesRef(alice), { ...preferencesData(), emailEnabled: false }));
  await test('Owner cannot opt in customer by client', false, () => setDoc(preferencesRef(owner), preferencesData()));
  await test('Cross-customer preference mutation denied', false, () => setDoc(preferencesRef(bob), preferencesData()));
  await test('Unknown preference document denied', false, () => setDoc(preferencesRef(alice, 'owner'), preferencesData()));
  await test('Email preference string instead of boolean denied', false, () => setDoc(preferencesRef(alice), { ...preferencesData(), emailEnabled: 'yes' }));

  const fileRef = (db, id, uid = 'alice', rid = 'r1') => doc(requestRef(db, uid, rid), 'files', id);
  const fileData = (path, patch = {}) => ({ name: 'project-design.pdf', storagePath: path, contentType: 'application/pdf', size: 2048, createdAt: serverTimestamp(), ...patch });
  const createFile = (db, patch = {}, uid = 'alice', rid = 'r1') => {
    const id = `file-${++sequence}`;
    return setDoc(fileRef(db, id, uid, rid), fileData(`request-files/${uid}/${rid}/${id}`, patch));
  };
  await test('Customer can attach PDF metadata to own enquiry', true, () => createFile(alice));
  await test('Owner can attach PDF metadata to customer enquiry', true, () => createFile(owner));
  await test('Customer can attach image metadata to own enquiry', true, () => createFile(alice, { contentType: 'image/webp' }));
  await test('Cross-customer file metadata creation denied', false, () => createFile(bob));
  await test('File metadata on missing enquiry denied', false, () => createFile(alice, {}, 'alice', 'missing'));
  await test('File metadata path cannot target other customer', false, () => createFile(alice, { storagePath: 'request-files/bob/r1/x' }));
  await test('File metadata remote URL denied', false, () => createFile(alice, { url: 'https://example.invalid/file.pdf' }));
  await test('Executable file metadata denied', false, () => createFile(alice, { contentType: 'application/x-msdownload' }));
  await test('SVG file metadata denied', false, () => createFile(alice, { contentType: 'image/svg+xml' }));
  await test('Oversize file metadata denied', false, () => createFile(alice, { size: 10485761 }));
  await test('Empty file metadata denied', false, () => createFile(alice, { size: 0 }));
  await test('Noninteger file size metadata denied', false, () => createFile(alice, { size: 1.5 }));
  await test('File metadata timestamps cannot be fabricated', false, () => createFile(alice, { createdAt: past }));
  const mediaRef = (db, id, category = 'personal', uid = 'founder') => doc(db, 'ownerMedia', uid, category, id);
  const createMedia = (db, patch = {}, category = 'personal', uid = 'founder', id = `media-${++sequence}`) => setDoc(mediaRef(db, id, category, uid), fileData(`owner-media/${uid}/${category}/${id}`, { name: 'studio-photo.webp', contentType: 'image/webp', ...patch }));
  await test('Owner can save personal photo metadata', true, () => createMedia(owner, {}, 'personal', 'founder', 'personal-photo'));
  await test('Owner can save business photo metadata separately', true, () => createMedia(owner, {}, 'business', 'founder', 'business-photo'));
  await test('Owner can read personal photo metadata', true, () => getDoc(mediaRef(owner, 'personal-photo')));
  await test('Owner can list business photo metadata', true, () => getDocs(collection(owner, 'ownerMedia', 'founder', 'business')));
  await test('Customer cannot see personal photo metadata', false, () => getDoc(mediaRef(alice, 'personal-photo')));
  await test('Anonymous cannot see business photo metadata', false, () => getDoc(mediaRef(anonymous, 'business-photo', 'business')));
  await test('Customer cannot create owner photo metadata', false, () => createMedia(alice));
  await test('String owner claim cannot create photo metadata', false, () => createMedia(stringOwner, {}, 'personal', 'fake-owner'));
  await test('Unverified owner cannot create photo metadata', false, () => createMedia(unverifiedOwner));
  await test('Owner cannot write another owner media folder', false, () => createMedia(owner, {}, 'business', 'other-owner'));
  await test('Owner cannot use uncategorized photo folder', false, () => createMedia(owner, {}, 'uncategorized'));
  await test('Owner media storage path must match category', false, () => createMedia(owner, { storagePath: 'owner-media/founder/business/wrong' }));
  await test('Owner cannot save PDF as photo', false, () => createMedia(owner, { contentType: 'application/pdf' }));
  await test('Owner cannot save SVG as photo', false, () => createMedia(owner, { contentType: 'image/svg+xml' }));
  await test('Owner oversized photo metadata denied', false, () => createMedia(owner, { size: 8388609 }));
  await test('Owner photo metadata arbitrary public URL denied', false, () => createMedia(owner, { publicUrl: 'https://example.invalid/photo.jpg' }));
  await test('Owner cannot mutate existing photo metadata', false, () => updateDoc(mediaRef(owner, 'personal-photo'), { name: 'renamed.webp' }));
  await test('Owner can delete own photo metadata', true, () => deleteDoc(mediaRef(owner, 'personal-photo')));
  await test('Customer cannot delete owner photo metadata', false, () => deleteDoc(mediaRef(alice, 'business-photo', 'business')));

  if (storageEnabled) {
    await env.clearStorage();
    const storageIdentities = new WeakMap();
    const storageContext = (uid, claims = {}) => {
      const instance = env.authenticatedContext(uid, { email: uid === 'founder' ? 'mohammedvashir75@gmail.com' : `${uid}@example.invalid`, email_verified: true, ...claims }).storage();
      storageIdentities.set(instance, uid);
      return instance;
    };
    const aliceStorage = storageContext('alice'), bobStorage = storageContext('bob');
    const ownerStorage = storageContext('founder', { owner: true });
    const unverifiedStorage = storageContext('alice', { email_verified: false });
    const fakeOwnerStorage = storageContext('founder', { owner: 'true' });
    const unverifiedOwnerStorage = storageContext('founder', { owner: true, email_verified: false });
    const otherOwnerStorage = storageContext('another-owner', { owner: true });
    const anonymousStorage = env.unauthenticatedContext().storage();
    const personalPath = 'owner-media/founder/personal/portrait';
    const businessPath = 'owner-media/founder/business/studio';
    const filePath = 'request-files/alice/r1/project-file';
    const upload = (storage, path, contentType = 'image/webp', size = 100, customMetadata = { uploadedBy: storageIdentities.get(storage) || 'anonymous' }) => storage.ref(path).put(new Uint8Array(size), { contentType, customMetadata });
    const metadata = (storage, path) => storage.ref(path).getMetadata();
    await test('Storage owner can upload personal photo', true, () => upload(ownerStorage, personalPath));
    await test('Storage owner can upload business photo separately', true, () => upload(ownerStorage, businessPath));
    await test('Storage owner can read own personal photo', true, () => metadata(ownerStorage, personalPath));
    await test('Storage owner can list business photos', true, () => ownerStorage.ref('owner-media/founder/business').listAll());
    await test('Storage anonymous personal photo access denied', false, () => metadata(anonymousStorage, personalPath));
    await test('Storage customer business photo access denied', false, () => metadata(aliceStorage, businessPath));
    await test('Storage another owner cannot read founder photos', false, () => metadata(otherOwnerStorage, personalPath));
    await test('Storage customer cannot upload owner photo', false, () => upload(aliceStorage, 'owner-media/alice/personal/forged'));
    await test('Storage string owner claim cannot upload photo', false, () => upload(fakeOwnerStorage, 'owner-media/founder/personal/forged'));
    await test('Storage unverified owner cannot upload photo', false, () => upload(unverifiedOwnerStorage, 'owner-media/founder/personal/unverified'));
    await test('Storage owner cannot upload to another owner folder', false, () => upload(ownerStorage, 'owner-media/another-owner/business/forged'));
    await test('Storage unknown photo category denied', false, () => upload(ownerStorage, 'owner-media/founder/public/forged'));
    await test('Storage owner PDF photo upload denied', false, () => upload(ownerStorage, 'owner-media/founder/personal/pdf', 'application/pdf'));
    await test('Storage owner SVG photo upload denied', false, () => upload(ownerStorage, 'owner-media/founder/personal/svg', 'image/svg+xml'));
    await test('Storage owner HTML photo upload denied', false, () => upload(ownerStorage, 'owner-media/founder/personal/html', 'text/html'));
    await test('Storage owner oversized photo upload denied', false, () => upload(ownerStorage, 'owner-media/founder/personal/large', 'image/webp', 8388609));
    await test('Storage owner empty photo upload denied', false, () => upload(ownerStorage, 'owner-media/founder/personal/empty', 'image/webp', 0));
    await test('Storage owner cannot overwrite existing photo', false, () => upload(ownerStorage, personalPath, 'image/webp', 101));
    await test('Storage owner cannot mutate photo metadata', false, () => ownerStorage.ref(personalPath).updateMetadata({ customMetadata: { caption: 'changed' } }));
    await test('Storage customer cannot delete owner photo', false, () => aliceStorage.ref(personalPath).delete());
    await test('Storage owner can delete own personal photo', true, () => ownerStorage.ref(personalPath).delete());
    await test('Storage customer can upload own enquiry attachment', true, () => upload(aliceStorage, filePath, 'application/pdf'));
    await test('Storage owner can upload customer deliverable', true, () => upload(ownerStorage, 'request-files/alice/r1/owner-file', 'application/pdf'));
    await test('Storage customer cannot forge owner uploader metadata', false, () => upload(aliceStorage, 'request-files/alice/r1/forged-uploader', 'application/pdf', 100, { uploadedBy: 'founder' }));
    await test('Storage attachment without uploader metadata denied', false, () => upload(aliceStorage, 'request-files/alice/r1/missing-uploader', 'application/pdf', 100, {}));
    await test('Storage customer can read own enquiry attachment', true, () => metadata(aliceStorage, filePath));
    await test('Storage owner can read customer attachment', true, () => metadata(ownerStorage, filePath));
    await test('Storage customer can list own attachments', true, () => aliceStorage.ref('request-files/alice/r1').listAll());
    await test('Storage cross-customer attachment read denied', false, () => metadata(bobStorage, filePath));
    await test('Storage cross-customer attachment list denied', false, () => bobStorage.ref('request-files/alice/r1').listAll());
    await test('Storage anonymous attachment read denied', false, () => metadata(anonymousStorage, filePath));
    await test('Storage unverified customer attachment read denied', false, () => metadata(unverifiedStorage, filePath));
    await test('Storage cross-customer attachment upload denied', false, () => upload(bobStorage, 'request-files/alice/r1/forged'));
    await test('Storage unverified customer upload denied', false, () => upload(unverifiedStorage, 'request-files/alice/r1/unverified'));
    await test('Storage attachment to missing enquiry denied', false, () => upload(aliceStorage, 'request-files/alice/missing/orphan'));
    await test('Storage owner attachment to missing enquiry denied', false, () => upload(ownerStorage, 'request-files/alice/missing/orphan'));
    await test('Storage executable attachment denied', false, () => upload(aliceStorage, 'request-files/alice/r1/exe', 'application/x-msdownload'));
    await test('Storage SVG attachment denied', false, () => upload(aliceStorage, 'request-files/alice/r1/svg', 'image/svg+xml'));
    await test('Storage oversized attachment denied', false, () => upload(aliceStorage, 'request-files/alice/r1/large', 'application/pdf', 10485761));
    await test('Storage empty attachment denied', false, () => upload(aliceStorage, 'request-files/alice/r1/empty', 'application/pdf', 0));
    await test('Storage existing attachment cannot be overwritten', false, () => upload(aliceStorage, filePath, 'application/pdf', 101));
    await test('Storage customer cannot overwrite owner deliverable', false, () => upload(aliceStorage, 'request-files/alice/r1/owner-file', 'application/pdf', 101));
    await test('Storage attachment metadata mutation denied', false, () => aliceStorage.ref(filePath).updateMetadata({ contentType: 'text/html' }));
    await test('Storage cross-customer attachment delete denied', false, () => bobStorage.ref(filePath).delete());
    await test('Storage customer cannot delete owner deliverable', false, () => aliceStorage.ref('request-files/alice/r1/owner-file').delete());
    await test('Storage owner can delete enquiry attachment', true, () => ownerStorage.ref(filePath).delete());
    await test('Storage customer can upload attachment for failure cleanup', true, () => upload(aliceStorage, 'request-files/alice/r1/cleanup', 'application/pdf'));
    await test('Storage customer can delete own failed upload', true, () => aliceStorage.ref('request-files/alice/r1/cleanup').delete());
    await test('Storage unrelated file upload denied', false, () => upload(ownerStorage, 'public/injected.html', 'text/html'));
  }

  report.sourceRulesUnchangedDuringTests = hash(await readFile(sourceRulesPath, 'utf8')) === report.rulesSha256;
  report.sourceStorageRulesUnchangedDuringTests = hash(await readFile(sourceStorageRulesPath, 'utf8')) === report.storageRulesSha256;
} catch (error) {
  report.fatalError = String(error?.stack || error);
  console.error(report.fatalError);
} finally {
  if (env) await env.cleanup();
  report.finishedAt = new Date().toISOString();
  report.passed = report.tests.filter(t => t.result === 'passed').length;
  report.failed = report.tests.filter(t => t.result === 'failed').length;
  report.result = !report.fatalError && report.failed === 0 && report.sourceRulesUnchangedDuringTests && report.sourceStorageRulesUnchangedDuringTests && storageEnabled ? 'passed' : 'failed';
  await writeFile('portal-rules-test-report.json', JSON.stringify(report, null, 2) + '\n');
  console.log(`RESULT ${report.result.toUpperCase()}: ${report.passed} passed, ${report.failed} failed`);
  if (report.result !== 'passed') process.exitCode = 1;
}
