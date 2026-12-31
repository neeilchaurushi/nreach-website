(function () {
'use strict';
class DCLogic {
  constructor(props) { this.props = props; this.state = {}; }
  setState(next) { Object.assign(this.state, next); if (!queued) { queued = true; Promise.resolve().then(paint); } }
}
let queued = false, vals = {};
class Component extends DCLogic {
  componentDidMount() {
    this.setState({ now: Date.now(), skip: false });
    this.tick = setInterval(() => this.setState({ now: Date.now() }), 1000);
    this.done = setTimeout(() => this.setState({ skip: true }), 6100);
    this.ids = ['top', 'why', 'how', 'sofar', 'stories', 'people', 'answers', 'join', 'donate', 'apply'];
    this.onScroll = () => {
      const line = Math.min(window.innerHeight, 900) * 0.45;
      let at = 'top';
      this.ids.forEach((id) => {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) at = id;
      });
      if (at !== (this.state || {}).at) this.setState(at === 'sofar' ? { at, flew: true } : { at });
    };
    window.addEventListener('scroll', this.onScroll, { passive: true });
    this.onMail = (e) => {
      const a = e.target && e.target.closest && e.target.closest('a[href^="mailto:"]');
      if (a && !e.defaultPrevented) this.mailHelp(a.getAttribute('href'));
    };
    document.addEventListener('click', this.onMail);
    this.onScroll();
  }
  componentWillUnmount() {
    clearInterval(this.tick);
    clearTimeout(this.done);
    clearTimeout(this.copyT);
    window.removeEventListener('scroll', this.onScroll);
    document.removeEventListener('click', this.onMail);
  }
  mailHelp(href) {
    const old = document.getElementById('mailhelp');
    if (old) old.remove();
    const q = new URLSearchParams((href.split('?')[1] || '').replace(/[+]/g, '%2B'));
    const su = q.get('subject') || '', body = q.get('body') || '', to = 'nreachf@gmail.com';
    const make = (tag, text, css) => { const x = document.createElement(tag); x.textContent = text; x.style.cssText = css; return x; };
    const box = make('div', '', 'position:fixed;z-index:60;left:50%;bottom:20px;transform:translateX(-50%);box-sizing:border-box;width:min(600px,calc(100vw - 32px));padding:20px 22px;border-radius:20px;background:#FFF6E6;color:#13234D;box-shadow:0 18px 60px rgba(3,8,25,.5);font:400 16px/1.5 Inter,sans-serif');
    box.id = 'mailhelp'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Other ways to write to us');
    const line = 'display:inline-flex;align-items:center;min-height:44px;box-sizing:border-box;padding:0 18px;border-radius:999px;border:1.5px solid #13234D;background:none;color:#13234D;font:600 15px Inter,sans-serif;text-decoration:none;cursor:pointer';
    const row = make('div', '', 'display:flex;flex-wrap:wrap;gap:10px;margin-top:14px');
    const link = (t, u) => { const x = make('a', t, line); x.href = u; x.target = '_blank'; x.rel = 'noopener'; return x; };
    const enc = encodeURIComponent;
    const copy = make('button', 'Copy our email', line);
    copy.onclick = async () => { await this.copy(to, 'mail'); copy.textContent = (this.state || {}).copied === 'mail no' ? to : 'Copied'; };
    const shut = make('button', 'Close', line + ';border-color:transparent;padding:0 10px');
    shut.onclick = () => box.remove();
    row.append(link('Write in Gmail', 'https://mail.google.com/mail/?view=cm&fs=1&to=' + to + '&su=' + enc(su) + '&body=' + enc(body)),
      link('WhatsApp us', 'https://wa.me/919106600662?text=' + enc(body || su)), copy, shut);
    box.append(make('p', 'Did your email app not open?', 'margin:0;font:600 17px Poppins,sans-serif'), make('p', 'Reach us at ' + to + ', or choose another way.', 'margin:4px 0 0'), row);
    document.body.append(box);
  }
  give(s) {
    const list = [
      ['4200', '₹4,200', 'Given every month, it lights one whole star in a year.', 8.4, 16.2],
      ['22000', '₹22,000', 'Enough to register one student for CA Final.', 44, 10.9],
      ['50000', '₹50,000', 'One student, supported for a full year at our highest level.', 100, 0],
      ['any', 'Another amount', 'Type any amount in your UPI app or bank transfer.', 0, 13.5]
    ];
    const cur = s.amt || '4200';
    const now = list.find((x) => x[0] === cur) || list[0];
    const open = !!(s.paid ?? this.props.payOpen ?? false);
    return {
      amounts: list.map((x) => ({
        label: x[1], on: x[0] === cur ? 'true' : 'false',
        bg: x[0] === cur ? '#13234D' : '#FFFFFF', fg: x[0] === cur ? '#FFFFFF' : '#13234D',
        bd: x[0] === cur ? '#13234D' : '#B9BED1',
        pick: () => this.setState({ amt: x[0] })
      })),
      amtNote: now[2],
      amtShare: cur === 'any' ? 'Every bit of light counts' : cur === '50000' ? 'One whole star' : Math.round(now[3]) + '% of one star',
      fillY: now[4],
      payLabel: cur === 'any' ? 'Donate any amount' : 'Donate ' + now[1],
      payTitle: cur === 'any' ? 'Scan to give any amount' : 'Scan and enter ' + now[1],
      pay: () => { this.setState({ paid: true }); this.show('pay'); },
      openPay: () => this.setState({ paid: true }),
      paid: open, hideQr: !open
    };
  }
  circle(s) {
    const people = [
      ['N Reach', 'The fee, shared', 'Tuition, exam and professional course fees. We pay up to half of what is left after other scholarships, straight to the college.'],
      ['A mentor', 'Someone from the real world', 'A doctor, CA, engineer or entrepreneur who already knows the road ahead. They meet the student at least once every term.'],
      ['A guide', 'Someone to ask', 'Which course? How do I save? How do I speak in an interview? The lessons college skips, from people who have lived them.'],
      ['The family', 'Home, on the same side', 'We sit with the student and a parent before we begin. When home understands the plan, it is easier to hold on.'],
      ['Friends of N Reach', 'People who open doors', 'An internship, a first interview, a good word. When a student is ready, we ask the people we know. That is a promise.'],
      ['Students before them', 'The ones who came this way', 'Four students have already walked this path with us. All four want to help the next one.'],
      ['You', 'One place is still open', 'If you think the way we do, come and be part of this, in any way you can. As a mentor, a teacher, an employer, a donor, or someone who remembers how it felt to need a hand.']
    ];
    const n = people.length, c = s.mate || 0, seen = s.seen || { 0: 1 };
    const count = Object.keys(seen).length, done = count === n;
    const go = (i) => {
      const now = this.state || {};
      const from = now.mate || 0;
      let step = ((i - from) % n + n) % n;
      if (step > n / 2) step -= n;
      this.setState({ mate: i, turnBy: (now.turnBy || 0) + step, seen: { ...(now.seen || { 0: 1 }), [i]: 1 } });
    };
    const out = {
      mates: people.map((p, i) => ({
        label: p[0], on: seen[i] ? 'true' : 'false', pick: () => go(i),
        size: i === c ? '36px' : '25px',
        fill: seen[i] ? '#FFE7B8' : 'rgba(185,196,247,.12)', stroke: seen[i] ? '#FFE7B8' : '#B9C4F7',
        glow: i === c ? 'drop-shadow(0 0 9px rgba(255,214,140,.95))' : 'none'
      })),
      mateWho: people[c][0], mateTitle: people[c][1], mateText: people[c][2],
      turn: ((s.turnBy || 0) * 360 / n).toFixed(2), arc: count * 100,
      orbN: done ? 'All here' : count + ' of ' + n,
      orbT: done ? 'ready for lift-off' : 'in the circle',
      orbCls: ((s.at || 'top') === 'how' ? 'walk ' : '') + (done ? 'done' : ''),
      orbGoing: !done, orbDone: done,
      nextMate: () => {
        const now = (this.state || {}).seen || { 0: 1 };
        for (let i = 0; i < n; i++) if (!now[i]) { go(i); return; }
      },
      againMate: () => { go(0); this.setState({ seen: { 0: 1 } }); }
    };
    people.forEach((p, i) => { out['gc' + i] = seen[i] ? 'on' : ''; out['gp' + i] = () => go(i); });
    return out;
  }
  bring(s) {
    const all = [
      ['An hour each term', '#9DB0FF', 'That is all a mentor needs to begin. One conversation, and a road the student could not see before.'],
      ['An introduction', '#C3AEFF', 'One call from you can open a door that has stayed shut.'],
      ['A skill to teach', '#E7A9F2', 'Interviews, money, English, confidence. One good evening can stay with a student for years.'],
      ['An internship or a job lead', '#FFA9BE', 'The first chance is often the hardest one to find. It may be sitting in your office.'],
      ['A gift', '#FFD08A', 'Any amount. It goes straight to the college, and the circle comes with it.'],
      ['An idea', '#9FE3CF', 'We are still building this. Tell us what we have missed.'],
      ['I am not sure yet', '#FFF0CF', 'That is fine. Come and meet us, and we will find your place together.']
    ];
    const got = s.brings || [], last = got[got.length - 1];
    const names = got.filter((i) => i < 6).map((i) => all[i][0].toLowerCase());
    const nl = String.fromCharCode(10);
    const body = ['Hello N Reach,', '', 'I would like to be part of the circle.' + (names.length ? ' I could bring: ' + names.join(', ') + '.' : ''), '', 'My name:', 'What I do:', 'My phone number:'].join(nl);
    return {
      gifts: all.map((g, i) => {
        const on = got.includes(i);
        return { name: g[0], on: on ? 'true' : 'false', back: on ? g[1] : 'rgba(255,255,255,.05)', edge: g[1], ink: on ? '#0B1633' : '#fff', star: on ? '#fff' : 'none', line: on ? '#0B1633' : g[1],
          pick: () => { const b = (this.state || {}).brings || []; this.setState({ brings: b.includes(i) ? b.filter((x) => x !== i) : [...b, i] }); } };
      }),
      bringLine: got.length ? all[last][2] : 'Mentors, teachers, employers, counsellors, friends. If you care about a student getting through, you already belong here.',
      bringBtn: got.length ? 'Bring ' + (got.length > 1 ? 'these' : 'this') + ' to the circle' : 'Join the circle',
      bringHref: 'mailto:nreachf@gmail.com?subject=' + encodeURIComponent('I would like to join the circle') + '&body=' + encodeURIComponent(body)
    };
  }
  show(id) {
    setTimeout(() => {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ block: window.innerWidth < 900 ? 'start' : 'nearest', behavior: 'smooth' });
    }, 80);
  }
  mentor(s) {
    const f = s.mf || {}, nl = String.fromCharCode(10);
    const set = (k) => (e) => { const v = e.target.value; this.setState({ mf: { ...((this.state || {}).mf || {}), [k]: v }, mMissing: false }); };
    const line = (k, v) => (v && v.trim() ? [k + ': ' + v.trim()] : []);
    const text = ['Hello N Reach,', '', 'I would like to be a mentor.', '', ...line('Name', f.name), ...line('What I do', f.work), ...line('City', f.city), ...line('Phone', f.phone), ...line('I could help with', f.note)].join(nl);
    const ready = ['name', 'work', 'phone'].every((k) => (f[k] || '').trim());
    return {
      mentorOpen: !!s.mentorOpen, mMissing: !!s.mMissing,
      openMentor: () => { this.setState({ mentorOpen: true }); this.show('mentor'); },
      mName: set('name'), mWork: set('work'), mCity: set('city'), mPhone: set('phone'), mNote: set('note'),
      mWa: 'https://wa.me/919106600662?text=' + encodeURIComponent(text),
      mMail: 'mailto:nreachf@gmail.com?subject=' + encodeURIComponent('I would like to be a mentor') + '&body=' + encodeURIComponent(text),
      mSend: (e) => { if (!ready) { e.preventDefault(); this.setState({ mMissing: true }); } }
    };
  }
  wish(i) {
    const lines = ['is waiting for its student.', 'could be a doctor one day.', 'could be the first graduate at home.', 'could be the next CA in the circle.', 'could come back and light another one.', 'could build something we have not thought of.', 'could be the teacher someone remembers.'];
    this.setState({ wish: i, wishText: 'Star ' + (i + 1) + ' ' + lines[(i * 3) % lines.length] });
  }
  async copy(text, key) {
    let ok = false;
    try {
      const t = document.createElement('textarea');
      t.value = text; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.top = '0'; t.style.opacity = '0';
      document.body.appendChild(t); t.select(); t.setSelectionRange(0, text.length);
      ok = document.execCommand('copy'); t.remove();
    } catch (e) { ok = false; }
    if (!ok) {
      try {
        await Promise.race([navigator.clipboard.writeText(text), new Promise((r, no) => setTimeout(no, 1200))]);
        ok = true;
      } catch (e) { ok = false; }
    }
    this.setState({ copied: key + (ok ? ' yes' : ' no') });
    clearTimeout(this.copyT);
    this.copyT = setTimeout(() => this.setState({ copied: '' }), 3500);
  }
  renderVals() {
    const s = this.state || {};
    const target = Date.parse('2027-04-01T00:00:00+05:30');
    let ms = Math.max(0, target - (s.now || Date.now()));
    const d = Math.floor(ms / 864e5); ms -= d * 864e5;
    const h = Math.floor(ms / 36e5); ms -= h * 36e5;
    const m = Math.floor(ms / 6e4); ms -= m * 6e4;
    const sec = Math.floor(ms / 1e3);
    const p = (n) => String(n).padStart(2, '0');
    const lit = Math.max(0, Math.min(50, Number(this.props.starsLit ?? 0) || 0));
    const at = s.at || 'top';
    const raised = Math.max(0, Math.min(25, Number(this.props.raisedLakh ?? 0) || 0));
    const open = this.props.applyOpen ?? false;
    const on = (id) => (at === id ? 'on' : '');
    return {
      days: String(d), hrs: p(h), mins: p(m), secs: p(sec),
      showIntro: (this.props.introOn ?? true) && !s.skip,
      skipIntro: () => this.setState({ skip: true }),
      menuOpen: !!s.menu,
      menuLabel: s.menu ? 'Close' : 'Menu',
      toggleMenu: () => this.setState({ menu: !s.menu }),
      closeMenu: () => this.setState({ menu: false }),
      stars50: Array.from({ length: 50 }, (_, i) => i < lit || i === s.wish
        ? { tap: () => this.wish(i), fill: '#FFE7B8', stroke: '#FFE7B8', glow: 'drop-shadow(0 0 7px rgba(255,214,140,.8))' }
        : { tap: () => this.wish(i), fill: 'rgba(185,196,247,.12)', stroke: '#8FA2F0', glow: 'none' }),
      wishLine: s.wishText || 'Touch a star. Each one is a student.',
      ...this.circle(s),
      ...this.bring(s),
      d_top: on('top'), d_why: on('why'), d_how: on('how'), d_sofar: on('sofar'),
      d_stories: on('stories'), d_people: on('people'), d_answers: on('answers'), d_join: ['join', 'donate', 'apply'].includes(at) ? 'on' : '',
      raisedPct: 'calc(' + (s.flew ? raised / 25 : 0).toFixed(4) + ' * (100% - 96px) + 52px)',
      raisedLine: raised > 0 ? '₹' + raised + ' lakh of ₹25 lakh raised.' : (s.now || Date.now()) < Date.parse('2027-01-03T00:00:00+05:30') ? '₹0 of ₹25 lakh raised. We start on 3 January 2027.' : '₹0 of ₹25 lakh raised. Yours could be the gift that lifts it off.',
      ...this.give(s),
      applyOpen: !!open, applyClosed: !open,
      showPill: !['top', 'how', 'join', 'donate', 'apply'].includes(at),
      ...this.mentor(s),
      policyOn: !!this.props.policyUrl, policyWait: !this.props.policyUrl, policyUrl: this.props.policyUrl || '#how',
      copyLabel: s.copied === 'upi yes' ? 'Copied' : s.copied === 'upi no' ? 'Press and hold the ID to copy' : 'Copy UPI ID',
      copyUpi: () => this.copy('9825793976@kotak', 'upi'),
      copyAccLabel: s.copied === 'acc yes' ? 'Copied' : s.copied === 'acc no' ? 'Press and hold the number to copy' : 'Copy account number',
      copyAcc: () => this.copy('1349111297', 'acc')
    };
  }
}
const binds = [[0,"?","showIntro"],[1,"@click","skipIntro"],[2,"class","{{d_top}}"],[3,"class","{{d_why}}"],[4,"class","{{d_how}}"],[5,"class","{{d_sofar}}"],[6,"class","{{d_stories}}"],[7,"class","{{d_people}}"],[8,"class","{{d_answers}}"],[9,"class","{{d_join}}"],[10,"@click","openPay"],[11,"@click","toggleMenu"],[11,"aria-expanded","{{menuOpen}}"],[11,"","{{menuLabel}}"],[12,"?","menuOpen"],[13,"@click","closeMenu"],[14,"@click","openPay"],[15,"","{{days}}"],[16,"","{{hrs}}"],[17,"","{{mins}}"],[18,"","{{secs}}"],[19,"?","showPill"],[20,"@click","openPay"],[21,"class","orb {{orbCls}}"],[22,"stroke-dasharray","{{arc}} 700"],[23,"style","transform: rotate({{turn}}deg)"],[24,"class","mate {{gc0}}"],[24,"@click","gp0"],[25,"class","mate {{gc1}}"],[25,"@click","gp1"],[26,"class","mate {{gc2}}"],[26,"@click","gp2"],[27,"class","mate {{gc3}}"],[27,"@click","gp3"],[28,"class","mate {{gc4}}"],[28,"@click","gp4"],[29,"class","mate {{gc5}}"],[29,"@click","gp5"],[30,"class","mate {{gc6}}"],[30,"@click","gp6"],[31,"","{{orbN}}"],[32,"","{{orbT}}"],[33,"@click","mates.0.pick"],[33,"aria-label","{{mates.0.label}}"],[33,"aria-pressed","{{mates.0.on}}"],[34,"style","width: {{mates.0.size}}; height: {{mates.0.size}}; filter: {{mates.0.glow}}; transition: width .3s ease, height .3s ease"],[34,"fill","{{mates.0.fill}}"],[34,"stroke","{{mates.0.stroke}}"],[35,"@click","mates.1.pick"],[35,"aria-label","{{mates.1.label}}"],[35,"aria-pressed","{{mates.1.on}}"],[36,"style","width: {{mates.1.size}}; height: {{mates.1.size}}; filter: {{mates.1.glow}}; transition: width .3s ease, height .3s ease"],[36,"fill","{{mates.1.fill}}"],[36,"stroke","{{mates.1.stroke}}"],[37,"@click","mates.2.pick"],[37,"aria-label","{{mates.2.label}}"],[37,"aria-pressed","{{mates.2.on}}"],[38,"style","width: {{mates.2.size}}; height: {{mates.2.size}}; filter: {{mates.2.glow}}; transition: width .3s ease, height .3s ease"],[38,"fill","{{mates.2.fill}}"],[38,"stroke","{{mates.2.stroke}}"],[39,"@click","mates.3.pick"],[39,"aria-label","{{mates.3.label}}"],[39,"aria-pressed","{{mates.3.on}}"],[40,"style","width: {{mates.3.size}}; height: {{mates.3.size}}; filter: {{mates.3.glow}}; transition: width .3s ease, height .3s ease"],[40,"fill","{{mates.3.fill}}"],[40,"stroke","{{mates.3.stroke}}"],[41,"@click","mates.4.pick"],[41,"aria-label","{{mates.4.label}}"],[41,"aria-pressed","{{mates.4.on}}"],[42,"style","width: {{mates.4.size}}; height: {{mates.4.size}}; filter: {{mates.4.glow}}; transition: width .3s ease, height .3s ease"],[42,"fill","{{mates.4.fill}}"],[42,"stroke","{{mates.4.stroke}}"],[43,"@click","mates.5.pick"],[43,"aria-label","{{mates.5.label}}"],[43,"aria-pressed","{{mates.5.on}}"],[44,"style","width: {{mates.5.size}}; height: {{mates.5.size}}; filter: {{mates.5.glow}}; transition: width .3s ease, height .3s ease"],[44,"fill","{{mates.5.fill}}"],[44,"stroke","{{mates.5.stroke}}"],[45,"@click","mates.6.pick"],[45,"aria-label","{{mates.6.label}}"],[45,"aria-pressed","{{mates.6.on}}"],[46,"style","width: {{mates.6.size}}; height: {{mates.6.size}}; filter: {{mates.6.glow}}; transition: width .3s ease, height .3s ease"],[46,"fill","{{mates.6.fill}}"],[46,"stroke","{{mates.6.stroke}}"],[47,"","{{mateWho}}"],[48,"","{{mateTitle}}"],[49,"","{{mateText}}"],[50,"?","orbGoing"],[51,"@click","nextMate"],[52,"?","orbDone"],[53,"@click","againMate"],[54,"?","policyOn"],[55,"href","{{policyUrl}}"],[56,"@click","stars50.0.tap"],[56,"style","width: 100%; max-width: 36px; height: auto; filter: {{stars50.0.glow}}"],[56,"fill","{{stars50.0.fill}}"],[56,"stroke","{{stars50.0.stroke}}"],[57,"@click","stars50.1.tap"],[57,"style","width: 100%; max-width: 36px; height: auto; filter: {{stars50.1.glow}}"],[57,"fill","{{stars50.1.fill}}"],[57,"stroke","{{stars50.1.stroke}}"],[58,"@click","stars50.2.tap"],[58,"style","width: 100%; max-width: 36px; height: auto; filter: {{stars50.2.glow}}"],[58,"fill","{{stars50.2.fill}}"],[58,"stroke","{{stars50.2.stroke}}"],[59,"@click","stars50.3.tap"],[59,"style","width: 100%; max-width: 36px; height: auto; filter: {{stars50.3.glow}}"],[59,"fill","{{stars50.3.fill}}"],[59,"stroke","{{stars50.3.stroke}}"],[60,"@click","stars50.4.tap"],[60,"style","width: 100%; max-width: 36px; height: auto; filter: {{stars50.4.glow}}"],[60,"fill","{{stars50.4.fill}}"],[60,"stroke","{{stars50.4.stroke}}"],[61,"@click","stars50.5.tap"],[61,"style","width: 100%; max-width: 36px; height: auto; filter: {{stars50.5.glow}}"],[61,"fill","{{stars50.5.fill}}"],[61,"stroke","{{stars50.5.stroke}}"],[62,"@click","stars50.6.tap"],[62,"style","width: 100%; max-width: 36px; height: auto; filter: {{stars50.6.glow}}"],[62,"fill","{{stars50.6.fill}}"],[62,"stroke","{{stars50.6.stroke}}"],[63,"@click","stars50.7.tap"],[63,"style","width: 100%; max-width: 36px; height: auto; filter: {{stars50.7.glow}}"],[63,"fill","{{stars50.7.fill}}"],[63,"stroke","{{stars50.7.stroke}}"],[64,"@click","stars50.8.tap"],[64,"style","width: 100%; max-width: 36px; height: auto; filter: {{stars50.8.glow}}"],[64,"fill","{{stars50.8.fill}}"],[64,"stroke","{{stars50.8.stroke}}"],[65,"@click","stars50.9.tap"],[65,"style","width: 100%; max-width: 36px; height: auto; filter: {{stars50.9.glow}}"],[65,"fill","{{stars50.9.fill}}"],[65,"stroke","{{stars50.9.stroke}}"],[66,"@click","stars50.10.tap"],[66,"style","width: 100%; max-width: 36px; height: auto; filter: {{stars50.10.glow}}"],[66,"fill","{{stars50.10.fill}}"],[66,"stroke","{{stars50.10.stroke}}"],[67,"@click","stars50.11.tap"],[67,"style","width: 100%; max-width: 36px; height: auto; filter: {{stars50.11.glow}}"],[67,"fill","{{stars50.11.fill}}"],[67,"stroke","{{stars50.11.stroke}}"],[68,"@click","stars50.12.tap"],[68,"style","width: 100%; max-width: 36px; height: auto; filter: {{stars50.12.glow}}"],[68,"fill","{{stars50.12.fill}}"],[68,"stroke","{{stars50.12.stroke}}"],[69,"@click","stars50.13.tap"],[69,"style","width: 100%; max-width: 36px; height: auto; filter: {{stars50.13.glow}}"],[69,"fill","{{stars50.13.fill}}"],[69,"stroke","{{stars50.13.stroke}}"],[70,"@click","stars50.14.tap"],[70,"style","width: 100%; max-width: 36px; height: auto; filter: {{stars50.14.glow}}"],[70,"fill","{{stars50.14.fill}}"],[70,"stroke","{{stars50.14.stroke}}"],[71,"@click","stars50.15.tap"],[71,"style","width: 100%; max-width: 36px; height: auto; filter: {{stars50.15.glow}}"],[71,"fill","{{stars50.15.fill}}"],[71,"stroke","{{stars50.15.stroke}}"],[72,"@click","stars50.16.tap"],[72,"style","width: 100%; max-width: 36px; height: auto; filter: {{stars50.16.glow}}"],[72,"fill","{{stars50.16.fill}}"],[72,"stroke","{{stars50.16.stroke}}"],[73,"@click","stars50.17.tap"],[73,"style","width: 100%; max-width: 36px; height: auto; filter: {{stars50.17.glow}}"],[73,"fill","{{stars50.17.fill}}"],[73,"stroke","{{stars50.17.stroke}}"],[74,"@click","stars50.18.tap"],[74,"style","width: 100%; max-width: 36px; height: auto; filter: {{stars50.18.glow}}"],[74,"fill","{{stars50.18.fill}}"],[74,"stroke","{{stars50.18.stroke}}"],[75,"@click","stars50.19.tap"],[75,"style","width: 100%; max-width: 36px; height: auto; filter: {{stars50.19.glow}}"],[75,"fill","{{stars50.19.fill}}"],[75,"stroke","{{stars50.19.stroke}}"],[76,"@click","stars50.20.tap"],[76,"style","width: 100%; max-width: 36px; height: auto; filter: {{stars50.20.glow}}"],[76,"fill","{{stars50.20.fill}}"],[76,"stroke","{{stars50.20.stroke}}"],[77,"@click","stars50.21.tap"],[77,"style","width: 100%; max-width: 36px; height: auto; filter: {{stars50.21.glow}}"],[77,"fill","{{stars50.21.fill}}"],[77,"stroke","{{stars50.21.stroke}}"],[78,"@click","stars50.22.tap"],[78,"style","width: 100%; max-width: 36px; height: auto; filter: {{stars50.22.glow}}"],[78,"fill","{{stars50.22.fill}}"],[78,"stroke","{{stars50.22.stroke}}"],[79,"@click","stars50.23.tap"],[79,"style","width: 100%; max-width: 36px; height: auto; filter: {{stars50.23.glow}}"],[79,"fill","{{stars50.23.fill}}"],[79,"stroke","{{stars50.23.stroke}}"],[80,"@click","stars50.24.tap"],[80,"style","width: 100%; max-width: 36px; height: auto; filter: {{stars50.24.glow}}"],[80,"fill","{{stars50.24.fill}}"],[80,"stroke","{{stars50.24.stroke}}"],[81,"@click","stars50.25.tap"],[81,"style","width: 100%; max-width: 36px; height: auto; filter: {{stars50.25.glow}}"],[81,"fill","{{stars50.25.fill}}"],[81,"stroke","{{stars50.25.stroke}}"],[82,"@click","stars50.26.tap"],[82,"style","width: 100%; max-width: 36px; height: auto; filter: {{stars50.26.glow}}"],[82,"fill","{{stars50.26.fill}}"],[82,"stroke","{{stars50.26.stroke}}"],[83,"@click","stars50.27.tap"],[83,"style","width: 100%; max-width: 36px; height: auto; filter: {{stars50.27.glow}}"],[83,"fill","{{stars50.27.fill}}"],[83,"stroke","{{stars50.27.stroke}}"],[84,"@click","stars50.28.tap"],[84,"style","width: 100%; max-width: 36px; height: auto; filter: {{stars50.28.glow}}"],[84,"fill","{{stars50.28.fill}}"],[84,"stroke","{{stars50.28.stroke}}"],[85,"@click","stars50.29.tap"],[85,"style","width: 100%; max-width: 36px; height: auto; filter: {{stars50.29.glow}}"],[85,"fill","{{stars50.29.fill}}"],[85,"stroke","{{stars50.29.stroke}}"],[86,"@click","stars50.30.tap"],[86,"style","width: 100%; max-width: 36px; height: auto; filter: {{stars50.30.glow}}"],[86,"fill","{{stars50.30.fill}}"],[86,"stroke","{{stars50.30.stroke}}"],[87,"@click","stars50.31.tap"],[87,"style","width: 100%; max-width: 36px; height: auto; filter: {{stars50.31.glow}}"],[87,"fill","{{stars50.31.fill}}"],[87,"stroke","{{stars50.31.stroke}}"],[88,"@click","stars50.32.tap"],[88,"style","width: 100%; max-width: 36px; height: auto; filter: {{stars50.32.glow}}"],[88,"fill","{{stars50.32.fill}}"],[88,"stroke","{{stars50.32.stroke}}"],[89,"@click","stars50.33.tap"],[89,"style","width: 100%; max-width: 36px; height: auto; filter: {{stars50.33.glow}}"],[89,"fill","{{stars50.33.fill}}"],[89,"stroke","{{stars50.33.stroke}}"],[90,"@click","stars50.34.tap"],[90,"style","width: 100%; max-width: 36px; height: auto; filter: {{stars50.34.glow}}"],[90,"fill","{{stars50.34.fill}}"],[90,"stroke","{{stars50.34.stroke}}"],[91,"@click","stars50.35.tap"],[91,"style","width: 100%; max-width: 36px; height: auto; filter: {{stars50.35.glow}}"],[91,"fill","{{stars50.35.fill}}"],[91,"stroke","{{stars50.35.stroke}}"],[92,"@click","stars50.36.tap"],[92,"style","width: 100%; max-width: 36px; height: auto; filter: {{stars50.36.glow}}"],[92,"fill","{{stars50.36.fill}}"],[92,"stroke","{{stars50.36.stroke}}"],[93,"@click","stars50.37.tap"],[93,"style","width: 100%; max-width: 36px; height: auto; filter: {{stars50.37.glow}}"],[93,"fill","{{stars50.37.fill}}"],[93,"stroke","{{stars50.37.stroke}}"],[94,"@click","stars50.38.tap"],[94,"style","width: 100%; max-width: 36px; height: auto; filter: {{stars50.38.glow}}"],[94,"fill","{{stars50.38.fill}}"],[94,"stroke","{{stars50.38.stroke}}"],[95,"@click","stars50.39.tap"],[95,"style","width: 100%; max-width: 36px; height: auto; filter: {{stars50.39.glow}}"],[95,"fill","{{stars50.39.fill}}"],[95,"stroke","{{stars50.39.stroke}}"],[96,"@click","stars50.40.tap"],[96,"style","width: 100%; max-width: 36px; height: auto; filter: {{stars50.40.glow}}"],[96,"fill","{{stars50.40.fill}}"],[96,"stroke","{{stars50.40.stroke}}"],[97,"@click","stars50.41.tap"],[97,"style","width: 100%; max-width: 36px; height: auto; filter: {{stars50.41.glow}}"],[97,"fill","{{stars50.41.fill}}"],[97,"stroke","{{stars50.41.stroke}}"],[98,"@click","stars50.42.tap"],[98,"style","width: 100%; max-width: 36px; height: auto; filter: {{stars50.42.glow}}"],[98,"fill","{{stars50.42.fill}}"],[98,"stroke","{{stars50.42.stroke}}"],[99,"@click","stars50.43.tap"],[99,"style","width: 100%; max-width: 36px; height: auto; filter: {{stars50.43.glow}}"],[99,"fill","{{stars50.43.fill}}"],[99,"stroke","{{stars50.43.stroke}}"],[100,"@click","stars50.44.tap"],[100,"style","width: 100%; max-width: 36px; height: auto; filter: {{stars50.44.glow}}"],[100,"fill","{{stars50.44.fill}}"],[100,"stroke","{{stars50.44.stroke}}"],[101,"@click","stars50.45.tap"],[101,"style","width: 100%; max-width: 36px; height: auto; filter: {{stars50.45.glow}}"],[101,"fill","{{stars50.45.fill}}"],[101,"stroke","{{stars50.45.stroke}}"],[102,"@click","stars50.46.tap"],[102,"style","width: 100%; max-width: 36px; height: auto; filter: {{stars50.46.glow}}"],[102,"fill","{{stars50.46.fill}}"],[102,"stroke","{{stars50.46.stroke}}"],[103,"@click","stars50.47.tap"],[103,"style","width: 100%; max-width: 36px; height: auto; filter: {{stars50.47.glow}}"],[103,"fill","{{stars50.47.fill}}"],[103,"stroke","{{stars50.47.stroke}}"],[104,"@click","stars50.48.tap"],[104,"style","width: 100%; max-width: 36px; height: auto; filter: {{stars50.48.glow}}"],[104,"fill","{{stars50.48.fill}}"],[104,"stroke","{{stars50.48.stroke}}"],[105,"@click","stars50.49.tap"],[105,"style","width: 100%; max-width: 36px; height: auto; filter: {{stars50.49.glow}}"],[105,"fill","{{stars50.49.fill}}"],[105,"stroke","{{stars50.49.stroke}}"],[106,"","{{wishLine}}"],[107,"aria-label","{{raisedLine}}"],[108,"style","position: absolute; left: 0; top: 0; height: 100%; box-sizing: border-box; width: {{raisedPct}}; border-radius: 999px; background: linear-gradient(90deg, #8FA2F0, #D79BE6, #FFD9A0)"],[109,"style","position: absolute; top: 6px; left: {{raisedPct}}; width: 0; height: 0"],[110,"","{{raisedLine}}"],[111,"@click","gifts.0.pick"],[111,"aria-pressed","{{gifts.0.on}}"],[111,"style","display: inline-flex; align-items: center; gap: 10px; min-height: 48px; padding: 0 20px 0 14px; border-radius: 999px; border: 1.5px solid {{gifts.0.edge}}; background: {{gifts.0.back}}; color: {{gifts.0.ink}}; font: 500 15.5px Inter, sans-serif; cursor: pointer; transition: background .25s ease, color .25s ease"],[112,"fill","{{gifts.0.star}}"],[112,"stroke","{{gifts.0.line}}"],[113,"","{{gifts.0.name}}"],[114,"@click","gifts.1.pick"],[114,"aria-pressed","{{gifts.1.on}}"],[114,"style","display: inline-flex; align-items: center; gap: 10px; min-height: 48px; padding: 0 20px 0 14px; border-radius: 999px; border: 1.5px solid {{gifts.1.edge}}; background: {{gifts.1.back}}; color: {{gifts.1.ink}}; font: 500 15.5px Inter, sans-serif; cursor: pointer; transition: background .25s ease, color .25s ease"],[115,"fill","{{gifts.1.star}}"],[115,"stroke","{{gifts.1.line}}"],[116,"","{{gifts.1.name}}"],[117,"@click","gifts.2.pick"],[117,"aria-pressed","{{gifts.2.on}}"],[117,"style","display: inline-flex; align-items: center; gap: 10px; min-height: 48px; padding: 0 20px 0 14px; border-radius: 999px; border: 1.5px solid {{gifts.2.edge}}; background: {{gifts.2.back}}; color: {{gifts.2.ink}}; font: 500 15.5px Inter, sans-serif; cursor: pointer; transition: background .25s ease, color .25s ease"],[118,"fill","{{gifts.2.star}}"],[118,"stroke","{{gifts.2.line}}"],[119,"","{{gifts.2.name}}"],[120,"@click","gifts.3.pick"],[120,"aria-pressed","{{gifts.3.on}}"],[120,"style","display: inline-flex; align-items: center; gap: 10px; min-height: 48px; padding: 0 20px 0 14px; border-radius: 999px; border: 1.5px solid {{gifts.3.edge}}; background: {{gifts.3.back}}; color: {{gifts.3.ink}}; font: 500 15.5px Inter, sans-serif; cursor: pointer; transition: background .25s ease, color .25s ease"],[121,"fill","{{gifts.3.star}}"],[121,"stroke","{{gifts.3.line}}"],[122,"","{{gifts.3.name}}"],[123,"@click","gifts.4.pick"],[123,"aria-pressed","{{gifts.4.on}}"],[123,"style","display: inline-flex; align-items: center; gap: 10px; min-height: 48px; padding: 0 20px 0 14px; border-radius: 999px; border: 1.5px solid {{gifts.4.edge}}; background: {{gifts.4.back}}; color: {{gifts.4.ink}}; font: 500 15.5px Inter, sans-serif; cursor: pointer; transition: background .25s ease, color .25s ease"],[124,"fill","{{gifts.4.star}}"],[124,"stroke","{{gifts.4.line}}"],[125,"","{{gifts.4.name}}"],[126,"@click","gifts.5.pick"],[126,"aria-pressed","{{gifts.5.on}}"],[126,"style","display: inline-flex; align-items: center; gap: 10px; min-height: 48px; padding: 0 20px 0 14px; border-radius: 999px; border: 1.5px solid {{gifts.5.edge}}; background: {{gifts.5.back}}; color: {{gifts.5.ink}}; font: 500 15.5px Inter, sans-serif; cursor: pointer; transition: background .25s ease, color .25s ease"],[127,"fill","{{gifts.5.star}}"],[127,"stroke","{{gifts.5.line}}"],[128,"","{{gifts.5.name}}"],[129,"@click","gifts.6.pick"],[129,"aria-pressed","{{gifts.6.on}}"],[129,"style","display: inline-flex; align-items: center; gap: 10px; min-height: 48px; padding: 0 20px 0 14px; border-radius: 999px; border: 1.5px solid {{gifts.6.edge}}; background: {{gifts.6.back}}; color: {{gifts.6.ink}}; font: 500 15.5px Inter, sans-serif; cursor: pointer; transition: background .25s ease, color .25s ease"],[130,"fill","{{gifts.6.star}}"],[130,"stroke","{{gifts.6.line}}"],[131,"","{{gifts.6.name}}"],[132,"","{{bringLine}}"],[133,"href","{{bringHref}}"],[133,"","{{bringBtn}}"],[134,"?","applyClosed"],[135,"?","applyClosed"],[136,"?","policyOn"],[137,"href","{{policyUrl}}"],[138,"@click","openPay"],[139,"@click","openMentor"],[140,"?","mentorOpen"],[141,"@input","mName"],[142,"@input","mWork"],[143,"@input","mCity"],[144,"@input","mPhone"],[145,"@input","mNote"],[146,"?","mMissing"],[147,"@click","mSend"],[147,"href","{{mWa}}"],[148,"@click","mSend"],[148,"href","{{mMail}}"],[149,"@click","amounts.0.pick"],[149,"aria-pressed","{{amounts.0.on}}"],[149,"style","min-height: 50px; padding: 0 22px; font: 600 15.5px Poppins, sans-serif; color: {{amounts.0.fg}}; background: {{amounts.0.bg}}; border: 1.5px solid {{amounts.0.bd}}; border-radius: 999px; cursor: pointer"],[149,"","{{amounts.0.label}}"],[150,"@click","amounts.1.pick"],[150,"aria-pressed","{{amounts.1.on}}"],[150,"style","min-height: 50px; padding: 0 22px; font: 600 15.5px Poppins, sans-serif; color: {{amounts.1.fg}}; background: {{amounts.1.bg}}; border: 1.5px solid {{amounts.1.bd}}; border-radius: 999px; cursor: pointer"],[150,"","{{amounts.1.label}}"],[151,"@click","amounts.2.pick"],[151,"aria-pressed","{{amounts.2.on}}"],[151,"style","min-height: 50px; padding: 0 22px; font: 600 15.5px Poppins, sans-serif; color: {{amounts.2.fg}}; background: {{amounts.2.bg}}; border: 1.5px solid {{amounts.2.bd}}; border-radius: 999px; cursor: pointer"],[151,"","{{amounts.2.label}}"],[152,"@click","amounts.3.pick"],[152,"aria-pressed","{{amounts.3.on}}"],[152,"style","min-height: 50px; padding: 0 22px; font: 600 15.5px Poppins, sans-serif; color: {{amounts.3.fg}}; background: {{amounts.3.bg}}; border: 1.5px solid {{amounts.3.bd}}; border-radius: 999px; cursor: pointer"],[152,"","{{amounts.3.label}}"],[153,"style","transform: translateY({{fillY}}px)"],[154,"","{{amtShare}}"],[155,"","{{amtNote}}"],[156,"@click","pay"],[156,"","{{payLabel}}"],[157,"?","paid"],[158,"?","hideQr"],[159,"?","paid"],[160,"","{{payTitle}}"],[161,"@click","copyUpi"],[161,"","{{copyLabel}}"],[162,"@click","copyAcc"],[162,"","{{copyAccLabel}}"],[163,"?","applyClosed"]];
const get = (path) => path.split('.').reduce((a, k) => (a == null ? a : a[k]), vals);
const page = document.documentElement.dataset.page;
const app = new Component(Object.assign({"introOn":true,"starsLit":0,"raisedLakh":0,"payOpen":false,"policyUrl":"/scholarship-policy.pdf","applyOpen":false}, window.NREACH || {}, page === 'donate' ? { payOpen: true, introOn: false } : {}));
if (document.documentElement.classList.contains('seen')) app.state.skip = true;
const els = {}; document.querySelectorAll('[data-b]').forEach((e) => { els[e.dataset.b] = e; });
const live = [];
binds.forEach(([id, kind, what]) => {
  const el = els[id];
  if (kind[0] === '@') el.addEventListener(kind.slice(1), (e) => { const f = get(what); if (f) f(e); });
  else live.push({ el, kind, what, was: undefined });
});
function paint() {
  queued = false; vals = app.renderVals();
  live.forEach((b) => {
    const v = b.kind === '?' ? !!get(b.what) : b.what.replace(/\{\{([\w.]+)\}\}/g, (m, p) => get(p));
    if (v === b.was) return; b.was = v;
    if (b.kind === '?') b.el.hidden = !v; else if (b.kind === '') b.el.textContent = v; else b.el.setAttribute(b.kind, v);
  });
}
paint(); app.componentDidMount();
if (app.props.introOn === false || app.state.skip) app.setState({ skip: true }); 
try { sessionStorage.nreach = '1'; } catch (e) {}
if (page === 'donate' && !location.hash) {
  const go = () => { const d = document.getElementById('donate'); if (d) d.scrollIntoView({ block: 'start', behavior: 'instant' }); };
  go(); window.addEventListener('load', go); if (document.fonts) document.fonts.ready.then(go);
}
})();
