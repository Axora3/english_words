// Variables used by Scriptable.
// icon-color: deep-purple; icon-glyph: book;
// English Words: offline iPhone Home Screen widget.
// No network requests. Progress is synced manually with JSON backups.
const seed = {"exportId":"2026-12-22T04:02:53.279Z","state":{"version":1,"settings":{"language":"mn","theme":"light","dailyTarget":5,"startTime":"09:00","interval":10,"reviewTime":"14:00","testTime":"20:00","notifications":false,"newNotifications":true,"reviewNotifications":true,"testNotifications":true,"sound":false,"vibration":false,"autoSpeak":false,"compact":false},"learned":{},"favorites":[],"difficult":[],"days":{},"reviews":[],"tests":[],"notified":[],"activeTest":null,"grammar":null},"words":[{"id":"1","word":"serendipity","translation":"азтай тохиолдол","ipa":"/ˌser.ənˈdɪp.ə.ti/","level":"C1"},{"id":"2","word":"embrace","translation":"тэврэх; хүлээн авах","ipa":"/ɪmˈbreɪs/","level":"B2"},{"id":"3","word":"resilient","translation":"бэрхшээлийг даван туулах чадвартай","ipa":"/rɪˈzɪl.i.ənt/","level":"C1"},{"id":"4","word":"curiosity","translation":"сониуч зан","ipa":"/ˌkjʊr.iˈɑː.sə.ti/","level":"B2"},{"id":"5","word":"thrive","translation":"цэцэглэн хөгжих","ipa":"/θraɪv/","level":"C1"},{"id":"6","word":"journey","translation":"аялал","ipa":"/ˈdʒɜːr.ni/","level":"A2"},{"id":"7","word":"achieve","translation":"хүрэх; биелүүлэх","ipa":"/əˈtʃiːv/","level":"B1"},{"id":"8","word":"grateful","translation":"талархсан","ipa":"/ˈɡreɪt.fəl/","level":"B1"},{"id":"9","word":"discover","translation":"нээх; олж мэдэх","ipa":"/dɪˈskʌv.ər/","level":"A2"},{"id":"10","word":"balance","translation":"тэнцвэр","ipa":"/ˈbæl.əns/","level":"B1"},{"id":"11","word":"breathe","translation":"амьсгалах","ipa":"/briːð/","level":"A2"},{"id":"12","word":"courage","translation":"зориг","ipa":"/ˈkɜːr.ɪdʒ/","level":"B2"},{"id":"13","word":"gentle","translation":"зөөлөн; дөлгөөн","ipa":"/ˈdʒen.təl/","level":"B1"},{"id":"14","word":"improve","translation":"сайжруулах","ipa":"/ɪmˈpruːv/","level":"A2"},{"id":"15","word":"opportunity","translation":"боломж","ipa":"/ˌɑː.pɚˈtuː.nə.ti/","level":"B1"},{"id":"16","word":"purpose","translation":"зорилго","ipa":"/ˈpɜːr.pəs/","level":"B1"},{"id":"17","word":"wonder","translation":"гайхах","ipa":"/ˈwʌn.dər/","level":"B1"},{"id":"18","word":"abundant","translation":"элбэг дэлбэг","ipa":"/əˈbʌn.dənt/","level":"C1"},{"id":"19","word":"essential","translation":"зайлшгүй чухал","ipa":"/ɪˈsen.ʃəl/","level":"B1"},{"id":"20","word":"reflect","translation":"эргэцүүлэх; тусгах","ipa":"/rɪˈflekt/","level":"B2"},{"id":"21","word":"kindness","translation":"сайхан сэтгэл","ipa":"/ˈkaɪnd.nəs/","level":"B1"},{"id":"22","word":"adapt","translation":"дасан зохицох","ipa":"/əˈdæpt/","level":"B2"},{"id":"23","word":"vivid","translation":"тод; амьд мэт","ipa":"/ˈvɪv.ɪd/","level":"B2"},{"id":"24","word":"wisdom","translation":"мэргэн ухаан","ipa":"/ˈwɪz.dəm/","level":"B2"},{"id":"25","word":"begin","translation":"эхлэх","ipa":"/bɪˈɡɪn/","level":"A1"},{"id":"26","word":"friend","translation":"найз","ipa":"/frend/","level":"A1"},{"id":"27","word":"learn","translation":"сурах","ipa":"/lɜːrn/","level":"A1"},{"id":"28","word":"meticulous","translation":"нягт нямбай","ipa":"/məˈtɪk.jə.ləs/","level":"C2"},{"id":"29","word":"tranquil","translation":"амар тайван","ipa":"/ˈtræŋ.kwɪl/","level":"C1"},{"id":"30","word":"perseverance","translation":"шантрашгүй зан","ipa":"/ˌpɜːr.səˈvɪr.əns/","level":"C2"}]};
const createWidgetModel = function createWidgetModel() {
  function dayKey(date = new Date()) {
    return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
  }
  function atTime(date, time) {
    const result = new Date(date), [hour, minute] = time.split(':').map(Number);
    result.setHours(hour, minute, 0, 0);
    return result.getTime();
  }
  function ensureDay(state, words, now = new Date()) {
    const key = dayKey(now);
    if (!state.days[key]) state.days[key] = {
      ids: words.filter(word => !state.learned[word.id]).slice(0, state.settings.dailyTarget).map(word => word.id),
      start: atTime(now, state.settings.startTime), interval: state.settings.interval,
    };
    return state.days[key];
  }
  function view(state, words, now = new Date()) {
    const day = ensureDay(state, words, now);
    const entries = day.ids.map((id,index) => ({id, at:day.start + index * day.interval * 60000}));
    const remaining = entries.filter(entry => !state.learned[entry.id]);
    const active = remaining.find(entry => entry.at <= now.getTime());
    const next = remaining.find(entry => entry.at > now.getTime());
    const history=Object.values(state.learned);
    const dates=new Set(history.map(item=>dayKey(new Date(item.learnedAt))));
    const cursor=new Date(now);
    if(!dates.has(dayKey(cursor)))cursor.setDate(cursor.getDate()-1);
    let streak=0;
    while(dates.has(dayKey(cursor))){streak++;cursor.setDate(cursor.getDate()-1);}
    const base=words.filter(word=>!word.id.startsWith('custom-'));
    const ordinal=Math.floor(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000);
    const tomorrow = new Date(now); tomorrow.setDate(tomorrow.getDate()+1); tomorrow.setHours(0,0,0,0);
    return {
      day:dayKey(now), status:active ? 'ready' : remaining.length ? 'waiting' : 'done',
      streak, due:history.filter(item=>item.dueAt<=now.getTime()).length, daily:base[ordinal%base.length],
      word:active ? words.find(word => word.id === active.id) : null,
      done:day.ids.filter(id => Boolean(state.learned[id])).length, total:day.ids.length,
      nextAt:next?.at || null,
      refreshAt:Math.min(next?.at || tomorrow.getTime(), tomorrow.getTime()),
    };
  }
  function mark(state, words, id, expectedDay, now = new Date()) {
    const current = view(state, words, now);
    if (current.status !== 'ready' || current.day !== expectedDay || current.word.id !== id) return false;
    state.learned[id] = {learnedAt:now.getTime(), dueAt:now.getTime(), stage:0};
    return true;
  }
  function valid(state, words) {
    const ids = new Set(words.map(word => word.id));
    const time = value => typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
    if (!state || state.version !== 1 || !state.settings || !state.learned || !state.days
      || Array.isArray(state.learned) || Array.isArray(state.days)) return false;
    const settings = state.settings;
    if (!['mn','en'].includes(settings.language) || !time(settings.startTime)
      || !Number.isInteger(settings.dailyTarget) || settings.dailyTarget < 1 || settings.dailyTarget > 20
      || !Number.isInteger(settings.interval) || settings.interval < 1 || settings.interval > 180) return false;
    const [hour,minute] = settings.startTime.split(':').map(Number);
    if (hour*60 + minute + (settings.dailyTarget-1)*settings.interval >= 1440) return false;
    if (!Object.entries(state.learned).every(([id,entry]) => ids.has(id) && entry
      && Number.isFinite(entry.learnedAt) && Number.isFinite(entry.dueAt)
      && Number.isInteger(entry.stage) && entry.stage >= 0 && entry.stage <= 6)) return false;
    return Object.entries(state.days).every(([key,day]) => /^\d{4}-\d{2}-\d{2}$/.test(key)
      && day && Array.isArray(day.ids) && day.ids.length <= 20 && day.ids.every(id => ids.has(id))
      && new Set(day.ids).size === day.ids.length && Number.isFinite(day.start)
      && Number.isInteger(day.interval) && day.interval >= 1 && day.interval <= 180);
  }
  return {dayKey, ensureDay, view, mark, valid};
};
await (async function runScriptableWidget(seed, model) {
  const words = seed.words;
  const fm = FileManager.local();
  const directory = fm.joinPath(fm.documentsDirectory(), 'EnglishWordsWidget');
  const path = fm.joinPath(directory, 'progress.json');
  const dictionaries = {
    mn: { ready:'ШИНЭ ҮГ', waiting:'ДАРААГИЙН ҮГ', done:'ӨНӨӨДӨР ДУУСЛАА', listen:'♪ Дуудлага', learned:'✓ Сурлаа',
      progress:'Өдрийн ахиц', tap:'Дуудлагыг сонсохын тулд дар', later:'Үг хугацаандаа нээгдэнэ', finished:'Өнөөдрийн үгээ сурч дууслаа.',
      menu:'English Words', preview:'Виджет харах', speak:'Үгийн дуудлага сонсох', mark:'Одоогийн үгийг сурсан гэж тэмдэглэх',
      backup:'Аппд оруулах нөөц хуулбар хадгалах', cancel:'Болих', ok:'За',
      update:'Шинэ хуулбар байна', updateBody:'Аппын шинэ хуулбараар виджетийн мэдээллийг солих уу? Виджет дээрх өөрчлөлтөө хадгалах бол эхлээд нөөц хуулбар гаргаарай.',
      replace:'Шинэ хуулбарыг ашиглах', keep:'Одоогийн мэдээллийг хадгалах', stale:'Энэ үг өөрчлөгдсөн эсвэл хугацаа нь болоогүй байна. Виджетийг дахин нээгээрэй.',
      saved:'Үгийг сурсан гэж хадгаллаа. iOS зөвшөөрөх үед нүүр дэлгэцийн виджет шинэчлэгдэнэ.',
      error:'Виджетийн мэдээллийг уншиж чадсангүй.', recover:'progress.json файлыг нөөцөлж аваад Scriptable дотроос скриптээ дахин тохируулна уу. Мэдээллийг автоматаар устгаагүй.' },
    en: { ready:'NEW WORD', waiting:'NEXT WORD', done:'ALL DONE TODAY', listen:'♪ Listen', learned:'✓ Learned',
      progress:'Daily progress', tap:'Tap to hear pronunciation', later:'Your word unlocks on schedule', finished:'You have finished today’s words.',
      menu:'English Words', preview:'Preview widget', speak:'Hear the current word', mark:'Mark the current word learned',
      backup:'Save a backup to import into the app', cancel:'Cancel', ok:'OK',
      update:'A new snapshot is available', updateBody:'Replace the widget’s data with the new app snapshot? Export a backup first if you want to keep changes made in the widget.',
      replace:'Use the new snapshot', keep:'Keep current progress', stale:'This word has changed or is not due yet. Open the widget again.',
      saved:'Word saved as learned. The Home Screen widget will refresh when iOS allows it.',
      error:'Could not read widget data.', recover:'Back up progress.json and check the script in Scriptable. Your data was not automatically deleted.' },
  };
  let state = JSON.parse(JSON.stringify(seed.state));
  let exportId = seed.exportId;
  let seenExportId = seed.exportId;
  let t = dictionaries[state.settings.language] || dictionaries.mn;
  const alert = async (title,message) => {const item = new Alert();item.title=title;item.message=message;item.addAction(t.ok);await item.presentAlert();};
  const save = () => fm.writeString(path, JSON.stringify({exportId,seenExportId,state}));
  const time = timestamp => {const date=new Date(timestamp);return `${String(date.getHours()).padStart(2,'0')}:${String(date.getMinutes()).padStart(2,'0')}`;};
  const link = (action, id = '', day = '') => {
    const base = URLScheme.forRunningScript();
    return base + (base.includes('?') ? '&' : '?') + `action=${encodeURIComponent(action)}&id=${encodeURIComponent(id)}&day=${encodeURIComponent(day)}`;
  };
  try {
    if (!model.valid(state, words)) throw Error('Invalid seed');
    if (!fm.fileExists(directory)) fm.createDirectory(directory,true);
    if (fm.fileExists(path)) {
      const cache = JSON.parse(fm.readString(path));
      if (!model.valid(cache.state, words) || typeof cache.exportId !== 'string') throw Error('Invalid cache');
      seenExportId=cache.seenExportId || cache.exportId;
      if (seenExportId !== seed.exportId && !config.runsInWidget) {
        const prompt = new Alert();prompt.title=t.update;prompt.message=t.updateBody;
        prompt.addAction(t.replace);prompt.addCancelAction(t.keep);
        if (await prompt.presentAlert() !== 0) {state=cache.state;exportId=cache.exportId;}
        seenExportId=seed.exportId;
      } else {state=cache.state;exportId=cache.exportId;}
    }
    t = dictionaries[state.settings.language] || dictionaries.mn;
    let current = model.view(state,words);
    save();
    const params = args.queryParameters || {};
    let showPreview = !config.runsInWidget && (!params.action || params.action === 'menu');
    if (!config.runsInWidget && params.action === 'speak') {
      const word = words.find(item => item.id === params.id);
      if (word) await Speech.speak(word.word);
    }
    if (!config.runsInWidget && params.action === 'learn') {
      if (model.mark(state,words,params.id,params.day)) {save();await alert(t.menu,t.saved);}
      else await alert(t.menu,t.stale);
    }
    if (showPreview) {
      const menu = new Alert();menu.title=t.menu;menu.message=t.progress+`: ${current.done}/${current.total}`;
      menu.addAction(t.preview);
      if (current.word) {menu.addAction(t.speak);menu.addAction(t.mark);}
      menu.addAction(t.backup);menu.addCancelAction(t.cancel);
      const choice = await menu.presentSheet();
      const backupIndex = current.word ? 3 : 1;
      if (choice === backupIndex) {
        await DocumentPicker.exportString(JSON.stringify(state,null,2),`english-words-backup-${model.dayKey()}.json`);
        showPreview=false;
      } else if (current.word && choice === 1) {await Speech.speak(current.word.word);showPreview=false;}
      else if (current.word && choice === 2) {
        model.mark(state,words,current.word.id,current.day);save();await alert(t.menu,t.saved);
      } else if (choice < 0) showPreview=false;
    }
    current=model.view(state,words);save();
    const widget = new ListWidget();
    const palette = state.settings.theme==='dark'
      ? {background:'223628',ink:'fff4d6',accent:'cae987',secondary:'d1dabe',button:'334e36'}
      : {background:'fff7df',ink:'263821',accent:'386323',secondary:'526346',button:'e6efc7'};
    widget.backgroundColor=new Color(palette.background);widget.setPadding(13,15,12,15);
    widget.url=current.word?link('speak',current.word.id,current.day):link('menu');
    // iOS decides the actual refresh time; this is only the earliest requested date.
    widget.refreshAfterDate=new Date(Math.min(Date.now()+15*60000,Math.max(Date.now()+60000,current.refreshAt)));
    const small=config.widgetFamily==='small';
    const text=(container,value,size,color=palette.ink,bold=false,limit=1)=>{
      const item=container.addText(value);item.font=bold?Font.boldSystemFont(size):Font.systemFont(size);
      item.textColor=new Color(color);item.lineLimit=limit;item.minimumScaleFactor=.65;return item;
    };
    const header=widget.addStack();header.layoutHorizontally();header.centerAlignContent();
    if(header.addImage && typeof Image!=='undefined'){
      const avatar=header.addImage(Image.fromData(Data.fromBase64String('iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAADaklEQVR42u1XT0gUURwW5t+zXbctOnQo8eAhzMBcNKSkjTKELKRCQqi2g6IUVlaaaOsu2hYS5J8yWyEP0SE62KUOXfbSwS6K1CG67EG6FLKHxOsvvjfzxrfbzjqzdnTgY2fe/H7f+35/3nuzJSXbl8OVUFhFQmE1W+QIJhQWTiisFfdeHOcSCiMLaZAUMXksobCMxJNxFZDlSLFKgwaadBrZYxNEvAYA/55hlW72a4Jn3o3zUnyfQTceqRSZUKnzicqJLBFhF/63YNvXpnP/5jcq55I4gpsRcGM47f6qcIBksFEX5Qhu4p8ZqjOofdr0939XuBDXQcgC4AyACCRWGiMFfNFsPOWVnxXb31MW8wkAaj4pPK0oUQHfeZQP0Qu/vYsK57IySG56ICMEVKWULBFdo6qIosJhyVH/WZ3qP2z4HHtv9oCVvSU3AlJYAXBC7WUBeI5WGyCKOTUf0o+ohQ9Kd7tHE8Kful6GWD4QIZMdnVXpwWEu4A+E5mB1ZBejy8NaVtnAgaZ0ypzTDmj3wcVZlU4MatRfbpKM+sw9AjWFDYB7jOEdL0O5QU33NR49MmJNPudlF0uBrLfL3kB4FEglRBUCbETE8I2bwjOuopcE1HDVGiN0NaLYbOJcwAe+VvTRYg6R3yAQvVAM4GuJSHs9jGIowVYml0VYvRHzIiCNxpKJLo0rdGFSoc4x58nwDjawlcfFNu6p/nc6s+sOYqA3rlF06N+euBfX+DthJ78Dl9ULro5jfEDYzsnrBq00llH3Q5M8dd5HVL2T1msDtNzs58A9xvAONrBdPRKgj+07bB63p2mWgIVz5mTAr4YAfTvtt5/XagP0qoNxrFkCANjAVjyDoygBaB5Bkg8iWjkrTgCXFwH8ULl7RcvKQD6kj5dxFLL5cdLPuVx9jOQeSGi2dSm98sRuxoDHfeY2DU4vyzAsjlY0YS7plxYfRQd0/ivf59q97jA5XKff6cMSUWAlyORotLdXSznkphNpn7pm0OAp3ftBlPfz/IBBw206TXYbfGlhAgDlwXLD/WLYR+/OlNJUi0Ez9YySIUbPKrcwufydN7GfZUAoMFPHaDxs0POGjbF8mDnEFpIhD6eg05UMscjLWvaz0GQCLw6ylekqNvZfJs4jJJgMsTAEJUMsJqEV49t/aIu5/gKHWb01mmSGAAAAAABJRU5ErkJggg==')));
      avatar.imageSize=new Size(18,18);
      header.addSpacer(4);
    }
    text(header,'English Words',10,palette.accent,true);header.addSpacer();
    if(!small)text(header,(state.settings.language==='mn'?`${current.streak} өдөр · ${current.due} давтах`:`${current.streak} days · ${current.due} due`)+'   ',10,palette.secondary);
    text(header,`${current.done}/${current.total}`,10,palette.secondary,true);
    widget.addSpacer(small?8:6);
    if (current.word) {
      text(widget,`${current.word.level} · ${t.ready}`,9,palette.accent,true);
      widget.addSpacer(4);
      text(widget,current.word.word,small?24:27,palette.ink,true);
      text(widget,current.word.ipa,9,palette.secondary);
      widget.addSpacer(4);
      text(widget,current.word.translation,small?11:12,palette.accent,false,2);
      widget.addSpacer();
      if (!small) {
        const row=widget.addStack();row.layoutHorizontally();row.spacing=10;
        for (const [label,action] of [[t.listen,'speak'],[t.learned,'learn']]) {
          const button=row.addStack();button.setPadding(6,10,6,10);button.cornerRadius=10;
          button.backgroundColor=new Color(palette.button);button.url=link(action,current.word.id,current.day);
          text(button,label,10,palette.accent,true);
        }
      } else text(widget,state.settings.language==='mn'?`${current.streak} өдөр · ${current.due} давтах`:`${current.streak} days · ${current.due} due`,10,palette.secondary);
    } else {
      text(widget,t[current.status],9,palette.accent,true);widget.addSpacer(10);
      text(widget,current.status==='waiting'?time(current.nextAt):'✓',small?29:36,palette.ink,true);
      widget.addSpacer(6);
      text(widget,current.daily?(state.settings.language==='mn'?'Өдрийн үг · ':'Today · ')+current.daily.word:t.finished,12,palette.secondary,false,2);
      if(current.daily)text(widget,current.daily.translation,11,palette.accent);
    }
    Script.setWidget(widget);
    if (!config.runsInWidget && showPreview) await widget.presentMedium();
    Script.complete();
  } catch (error) {
    const widget=new ListWidget();widget.backgroundColor=new Color('0b1020');widget.setPadding(16,16,16,16);
    const title=widget.addText(t.error);title.font=Font.boldSystemFont(13);title.textColor=new Color('f4f6fb');
    widget.addSpacer(8);const note=widget.addText(t.recover);note.font=Font.systemFont(10);note.textColor=new Color('9aa3c0');
    widget.url=link('menu');Script.setWidget(widget);
    if (!config.runsInWidget) await alert(t.error,t.recover);
    Script.complete();
  }
})(seed, createWidgetModel());
