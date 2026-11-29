import React,{useEffect,useState} from 'react';
import {Link} from 'react-router-dom';
import {ArrowRight,BookOpen,AlertTriangle,RefreshCw,Plus,Sparkles} from 'lucide-react';
import {useLanguage} from '../state/language';
import {api} from '../api';
import ProgressBar from '../components/ProgressBar';
import './course-library.css';
export default function Courses(){
 const {lang}=useLanguage(),l=(k,e,r)=>({KZ:k,EN:e,RU:r}[lang]||e);
 const [courses,setCourses]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState('');
 async function load(){setLoading(true);setError('');try{const data=await api('/courses');if(!Array.isArray(data))throw new Error('Invalid course response');setCourses(data)}catch(e){setError(e.message)}finally{setLoading(false)}}
 useEffect(()=>{load()},[]);
 return <section className="cl-page"><header className="cl-header"><div><h1>{l('Менің оқу кітапханам','My learning library','Моя учебная библиотека')}</h1><p>{l('Жеке пәндеріңіз бен оқу материалдарыңыз','Your personal courses and learning materials','Ваши предметы и учебные материалы')}</p></div><Link className="cl-edit" to="/profile"><Plus size={17}/>{l('Пәндерді басқару','Manage subjects','Управление предметами')}</Link></header>
 {loading?<p role="status">{l('Жүктелуде...','Loading...','Загрузка...')}</p>:error?<div className="card" role="alert"><AlertTriangle size={18}/> {error} <button onClick={load}><RefreshCw size={15}/>{l('Қайталау','Retry','Повторить')}</button></div>:!courses.length?<div className="card"><h2>{l('Пәндер әлі жоқ','No subjects yet','Предметов пока нет')}</h2><Link to="/profile">{l('Пәндерді таңдау','Select subjects','Выбрать предметы')}</Link></div>:<><p className="cl-count">{courses.length} {l('пән','subjects','предметов')}</p><div className="cl-grid">{courses.map(c=>{const ready=c.topicCount>0;return <article className="cl-card" key={c.id}><div className="cl-top"><span className="cl-icon"><BookOpen size={23}/></span><span className={'cl-status '+(ready?'cl-ready':'')}>{ready?l('Материалдар бар','Materials available','Материалы доступны'):l('Дайындау қажет','Preparation needed','Нужна подготовка')}</span></div><h2>{c.title}</h2><p>{ready?l('Сабақтарды оқып, тақырыптық тесттерді орындаңыз.','Study lessons and take topic quizzes.','Изучайте уроки и проходите тесты.'):l('AI көмегімен сабақтар мен тесттер дайындаңыз.','Prepare lessons and quizzes with AI.','Подготовьте уроки и тесты с ИИ.')}</p><div className="cl-bottom"><div className="cl-meta"><span>{c.topicCount} {l('тақырып','topics','тем')}</span><strong>{ready?c.progressPercent+'%':'—'}</strong></div><ProgressBar value={ready?c.progressPercent:0}/><Link className="cl-open" to={'/courses/'+c.id}>{!ready&&<Sparkles size={16}/>}<span>{ready?l('Пәнді ашу','Open course','Открыть предмет'):l('Материал дайындау','Prepare materials','Подготовить материалы')}</span><ArrowRight size={17}/></Link></div></article>})}</div></>}
 </section>
}
