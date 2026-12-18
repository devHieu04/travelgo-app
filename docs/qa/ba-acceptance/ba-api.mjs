// Kiểm tra phía server cho các quy tắc BA (UC-01→10) trên API thật. Ghi ba-api-results.json
import { readFileSync, writeFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { execFileSync } from 'node:child_process';
const API = 'http://localhost:3000';
const LOG = process.argv[2];
const { linh, outsider } = JSON.parse(readFileSync(new URL('./data.json', import.meta.url)));
const ba = JSON.parse(readFileSync(new URL('./ba.json', import.meta.url)));
const T = ba.tripId;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const sql = (q) => execFileSync('docker', ['exec', 'travelgo-api-db-1', 'psql', '-U', 'travelgo', '-d', 'travelgo', '-At', '-c', q]).toString().trim();
const results = [];
const short = (v) => { const s = typeof v === 'string' ? v : JSON.stringify(v); return s && s.length > 400 ? s.slice(0, 400) + `… (${s.length} ký tự)` : s; };
async function req(method, path, auth, body) {
  const res = await fetch(API + path, { method, headers: { 'Content-Type': 'application/json', ...(auth ? { Authorization: `Bearer ${auth}` } : {}) }, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await res.text(); let json; try { json = text ? JSON.parse(text) : null; } catch { json = text; }
  return { status: res.status, body: json, request: `${method} ${path}${body === undefined ? '' : '\n' + JSON.stringify(body)}` };
}
const msg = (r) => (r.body && typeof r.body === 'object' ? r.body.message : r.body);
const is = (r, status, message) => [[r.status === status, `status ${r.status} (mong đợi ${status})`], ...(message ? [[msg(r) === message, `message "${msg(r)}"`]] : [])];
function record(id, trace, title, expected, r, checks, note = '') {
  const pass = checks.every(([ok]) => ok);
  results.push({ id, trace, title, expected, request: r.request, status: r.status, response: short(r.body), checks: checks.map(([ok, d]) => `${ok ? '✓' : '✗'} ${d}`), pass, note });
  console.log(`${pass ? 'PASS' : 'FAIL'} ${id} ${r.status}`);
}
async function otpLogin(phone, extra = {}) {
  await req('POST', '/auth/otp', null, { phone });
  await sleep(700);
  const digits = phone.replace(/\D/g, '').slice(-9);
  const line = readFileSync(LOG, 'utf8').split('\n').filter((l) => l.includes('Mã OTP') && l.replace(/\D/g, '').includes(digits)).at(-1);
  const code = line.replace(/\x1b\[[0-9;]*m/g, '').match(/: (\d{6})/)[1];
  return req('POST', '/auth/otp/verify', null, { phone, code, ...extra });
}

// UC-01
const ph = sql("select consent_version || ' | ' || (consent_at is not null) from users where display_name='Phương' order by created_at desc limit 1");
record('BA-API-01', 'UC-01, PHASES 7', 'Đăng ký trên app lưu đồng ý điều khoản v1', 'users.consent_version = v1, consent_at có giá trị', { request: "SQL: select consent_version, consent_at from users where display_name='Phương'", status: 'DB', body: ph }, [[ph === 'v1 | true', `DB trả "${ph}"`]]);
const noConsent = await otpLogin('0905555555', { displayName: 'Khách thử' });
record('BA-API-02', 'UC-01 A1, PHASES 7', 'Tạo tài khoản không gửi đồng ý bị từ chối', '422, code CONSENT_REQUIRED; không tạo tài khoản', { ...noConsent, request: 'POST /auth/otp/verify\n{"phone":"0905555555","code":"<mã đúng>","displayName":"Khách thử"}' }, [...is(noConsent, 422), [noConsent.body?.code === 'CONSENT_REQUIRED', `code ${noConsent.body?.code}`], [sql("select count(*) from users where phone like '%905555555'") === '0', 'không có user mới trong DB']]);
const phuongLogin = await otpLogin('0904444444');
const phuong = phuongLogin.body.accessToken;

// UC-02
const rid = randomUUID();
const c1 = await req('POST', '/trips', linh, { requestId: rid, title: 'BA thử gửi lại', daysCount: 2 });
const c2 = await req('POST', '/trips', linh, { requestId: rid, title: 'BA thử gửi lại', daysCount: 2 });
const n = (await req('GET', '/trips', linh)).body.filter((t) => t.title === 'BA thử gửi lại').length;
record('BA-API-03', 'UC-02 A3, AC-04.4', 'Gửi lại cùng requestId không tạo chuyến trùng', 'Hai lần gửi trả cùng id; danh sách có 1 chuyến', c2, [[c1.body?.id === c2.body?.id, `id lần 1 ${c1.body?.id?.slice(0, 8)}…, lần 2 ${c2.body?.id?.slice(0, 8)}…`], [n === 1, `danh sách có ${n} chuyến tên này`]]);
const mine = (await req('GET', `/trips/${c1.body.id}`, linh)).body;
record('BA-API-04', 'UC-02 bước 5, BR-TRIP-02', 'Người tạo chuyến là chủ chuyến', 'Thành viên hiện tại có role owner', { status: 200, body: mine.members?.map((m) => ({ displayName: m.displayName, role: m.role })), request: `GET /trips/${c1.body.id}` }, [[mine.members?.find((m) => m.id === mine.currentMemberId)?.role === 'owner', 'role của người tạo = owner']]);

// UC-03
const acc = await req('POST', '/invites/accept', outsider, { token: ba.inviteAll });
record('BA-API-05', 'UC-03 A1/A4, BR-COL-01', 'Nhận lời mời đã thu hồi bị từ chối', '4xx, người ngoài không thành thành viên', acc, [[acc.status >= 400 && acc.status < 500, `status ${acc.status}`], [(await req('GET', `/trips/${T}`, outsider)).status === 404, 'người ngoài vẫn nhận 404 khi xem chuyến']]);
const peek = await req('GET', `/trips/${T}`, outsider);
record('BA-API-06', 'BR-TRIP-03, BR-TRIP-04', 'Người ngoài không đọc được chuyến riêng tư', '404, "Không tìm thấy chuyến đi."', peek, is(peek, 404, 'Không tìm thấy chuyến đi.'));

// UC-04
const add = await req('POST', `/trips/${T}/itinerary`, phuong, { dayIndex: 1, title: 'Thành viên tự thêm' });
record('BA-API-07', 'UC-04 A2, AC Chuyến đi', 'Thành viên thường thêm hoạt động bị server từ chối', '403', add, is(add, 403));

// UC-06
const mk = await req('POST', `/trips/${T}/collaboration`, phuong, { action: 'poll', title: 'Thành viên mở bình chọn', choices: ['A', 'B'], hours: 1 });
record('BA-API-08', 'UC-06, PHASES 5', 'Thành viên thường không mở được bình chọn', '403', mk, is(mk, 403));
const p2 = await req('POST', `/trips/${T}/collaboration`, linh, { action: 'poll', title: 'Tối ngày 2 ăn gì?', choices: ['Hải sản', 'Mì Quảng'], hours: 1 });
const polls = (await req('GET', `/trips/${T}/polls`, linh)).body;
const late = polls.find((p) => p.title === 'Tối ngày 2 ăn gì?');
sql(`update trip_polls set deadline = now() - interval '1 minute' where id = '${late.id}'`);
const v = await req('POST', `/trips/${T}/collaboration`, phuong, { action: 'vote', pollId: late.id, index: 0 });
record('BA-API-09', 'UC-06 A1, AC Bình chọn, PHASES 5', 'Phiếu sau hạn bị từ chối', '409, "Đã hết hạn bỏ phiếu."', { ...v, request: v.request + '\n(trước đó đặt deadline của bình chọn về 1 phút trước bằng SQL)' }, is(v, 409, 'Đã hết hạn bỏ phiếu.'), p2.status === 201 || p2.status === 200 ? '' : `tạo bình chọn trả ${p2.status}`);
const first = polls.find((p) => p.title === 'Chiều ngày 1 đi đâu?');
const dec = await req('POST', `/trips/${T}/collaboration`, phuong, { action: 'decide', pollId: first.id, index: 1 });
record('BA-API-10', 'BR-VOTE-03, PHASES 5', 'Thành viên không chốt được phương án', '403', dec, is(dec, 403));

// UC-08
const fund = (await req('GET', `/trips/${T}/fund`, linh)).body;
const sp = await req('POST', `/trips/${T}/fund`, phuong, { id: randomUUID(), action: 'spend', amount: 100000, note: 'Thành viên tự chi quỹ', version: fund.version });
record('BA-API-11', 'UC-08 A4, BR-FUND-02', 'Thành viên chi từ quỹ bị từ chối', '403, "Chỉ chủ chuyến được quản lý quỹ."', sp, is(sp, 403, 'Chỉ chủ chuyến được quản lý quỹ.'));
const cl = await req('POST', `/trips/${T}/fund`, linh, { id: randomUUID(), action: 'close', version: fund.version });
record('BA-API-12', 'UC-10, PHASES 4', 'Không đóng quỹ khi còn khoản chờ', '409, "Cần xử lý hết các khoản chờ trước khi đóng."', cl, is(cl, 409, 'Cần xử lý hết các khoản chờ trước khi đóng.'), `Quỹ lúc chạy: ${fund.pending ?? '?'} khoản chờ`);
const neg = await req('POST', `/trips/${T}/fund`, linh, { id: randomUUID(), action: 'spend', amount: -5000, note: 'Âm', version: fund.version });
record('BA-API-13', 'UC-08 A1', 'Số tiền âm bị từ chối', '400', neg, is(neg, 400));

// UC-09
const exps = (await req('GET', `/trips/${T}/expenses`, linh)).body;
const e = exps.find((x) => x.title === 'Khách sạn đêm 1');
const patch = await req('PATCH', `/trips/${T}/expenses/${e.id}`, linh, { title: e.title, amount: 700000, paidByMemberId: e.paidByMemberId, memberIds: e.shares.map((s) => s.memberId), splitMethod: 'equal', category: e.category });
const afterList = (await req('GET', `/trips/${T}/expenses`, linh)).body;
const hist = sql(`select count(*) from expenses where trip_id='${T}'`);
record('BA-API-14', 'UC-09 A4, AC Ngân sách/quỹ, BR-FUND-11', 'Sửa khoản chi đã ghi phải tạo bút toán điều chỉnh, giữ lịch sử', 'Có bản ghi đảo/điều chỉnh hoặc lịch sử số tiền trước (600.000) và sau (700.000)', patch, [[patch.status === 200, `PATCH trả ${patch.status}`], [afterList.filter((x) => x.title === e.title).length > 1 || hist !== '1', `Sau khi sửa: danh sách có ${afterList.filter((x) => x.title === e.title).length} bản ghi "${e.title}", amount ${afterList.find((x) => x.id === e.id)?.amount}; bảng expenses của chuyến có ${hist} dòng, không có lịch sử số tiền cũ`]], 'Lệch BA: API ghi đè trực tiếp (REVIEW.md đã nêu).');

writeFileSync(new URL('./ba-api-results.json', import.meta.url), JSON.stringify({ ranAt: new Date().toISOString(), results }, null, 2));
console.log(`${results.filter((x) => x.pass).length}/${results.length} pass`);
