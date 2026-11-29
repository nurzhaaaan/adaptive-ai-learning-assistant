import React,{useEffect,useState} from 'react';
import {api} from '../api';
import {Link,useParams} from 'react-router-dom';
import ProgressBar from '../components/ProgressBar';
import {useLanguage} from '../state/language';
export default function CourseDetails(){
 const {id}=useParams();const {lang}=useLanguage();const l=(k,e,r)=>({KZ:k,EN:e,RU:r}[lang]);
 const [course,setCourse]=useState(null),[error,setError]=useState(''),[retry,setRetry]=useState(0),[busy,setBusy]=useState(false);
 useEffect(()=>{let active=true;setCourse(null);setError('');api('/courses/'+id).then(x=>{if(active)setCourse(x)}).catch(e=>{if(active)setError(e.message)});return()=>{active=false}},[id,retry]);
 async function generate(){setBusy(true);setError('');try{await api('/academic/courses/'+id+'/generate',{method:'POST',body:JSON.stringify({language:lang})});setCourse(await api('/courses/'+id))}catch(e){setError(e.message)}finally{setBusy(false)}}
 if(!course)return <div className="card">{error?<>{error} <button onClick={()=>setRetry(x=>x+1)}>{l('Қайталау','Retry','Повторить')}</button></>:l('Жүктелуде...','Loading...','Загрузка...')}</div>;
 return <><header className="page-head"><div><h1>{course.title}</h1><p>{course.code.startsWith('AI-')?l('Жеке пән · AI оқу материалдары','Personal subject · AI learning materials','Личный предмет · учебные материалы ИИ'):course.description}</p></div>{course.topics.length>0&&<Link className="secondary inline" to={'/diagnostic/'+id}>{l('Диагностикалық тест','Diagnostic test','Диагностический тест')}</Link>}</header>
 {error&&<p role="alert">{error}</p>}
 {!course.topics.length?<section className="card"><h2>{l('Оқу материалдарын дайындау','Prepare learning materials','Подготовить учебные материалы')}</h2><p>{l('AI осы пәнге төрт тақырып және үш деңгейдегі тесттер жасайды. Материалды тексеріп пайдаланыңыз.','AI creates four lessons and three quiz levels for this subject. Review generated content before relying on it.','ИИ создаст четыре темы и тесты трех уровней. Проверяйте материалы перед использованием.')}</p><button className="primary" disabled={busy||!course.code.startsWith('AI-')} onClick={generate}>{busy?l('AI дайындауда...','Generating...','Генерация...'):l('AI арқылы сабақтар мен тесттер жасау','Generate lessons and quizzes','Создать уроки и тесты')}</button></section>:<div className="topic-list">{course.topics.map(t=><article className="topic-card" key={t.id}><div className="topic-number">{t.orderNumber}</div><div className="topic-main"><h2>{t.title}</h2><p style={{whiteSpace:'pre-wrap'}}>{t.content}</p><div className="topic-stats"><span>{l('Меңгеру','Mastery','Освоение')} <strong>{t.status==='NOT_STARTED'?'—':t.masteryScore+'%'}</strong></span><span>{l('Қиындық','Difficulty','Сложность')} {t.difficulty}</span></div><ProgressBar value={t.masteryScore}/></div><Link className="primary inline" to={'/quiz/'+t.id}>{l('Тест бастау','Start quiz','Начать тест')}</Link></article>)}</div>}</>
}
