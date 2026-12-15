import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Activity, Archive, ArrowLeft, ArrowRight, Check, ChevronRight, Clock3, FileText, Fingerprint, LockKeyhole, MapPin, ShieldAlert, X } from "lucide-react";
import { chapters, documents, type Doc } from "./content";
import { getProgress, revealFinal, startSession, submitAnswer } from "./api";

type Progress = { completed?: string[]; currentChapter?: number; complete?: boolean; revelation?: string };
const FORM_URL = "https://forms.gle/hTsbrE39KCAdjxi6A";

export default function App() {
  const [entered, setEntered] = useState(false);
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState<Progress>({ completed: [], currentChapter: 1 });
  const [chapter, setChapter] = useState(1);
  const [selectedDoc, setSelectedDoc] = useState<Doc | null>(null);
  const [answer, setAnswer] = useState("");
  const [activeQuestion, setActiveQuestion] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [revelation, setRevelation] = useState("");
  const [finalSeal, setFinalSeal] = useState("");

  useEffect(() => {
    startSession().then((p) => { setProgress(p); setChapter(p.currentChapter || 1); }).catch(() => setNotice("Archive connection unavailable. Check the records gateway.")).finally(() => setLoading(false));
  }, []);

  const completed = progress.completed || [];
  const current = chapters.find(c => c.id === chapter) || chapters[0];
  const visibleDocs = useMemo(() => documents.filter(d => {
    if (chapter === 1) return ["DOC-001","DOC-002","DOC-003"].includes(d.id);
    if (chapter === 2) return ["DOC-004","DOC-005","DOC-006"].includes(d.id);
    if (chapter === 3) return ["DOC-007","DOC-008","DOC-009","DOC-010"].includes(d.id);
    if (chapter === 4) return ["DOC-011","DOC-012","DOC-013"].includes(d.id);
    if (chapter === 5) return ["DOC-014","DOC-015","DOC-016"].includes(d.id);
    return ["DOC-017","DOC-018","DOC-019"].includes(d.id);
  }), [chapter]);

  async function answerQuestion() {
    if (!activeQuestion || !answer.trim()) return;
    setBusy(true); setNotice("");
    try {
      const result = await submitAnswer(activeQuestion, answer);
      if (result.ok) {
        const p = await getProgress(); setProgress(p);
        setNotice("Record verified. Investigation file updated.");
        setAnswer(""); setActiveQuestion(null);
      } else setNotice(result.error || "Record could not be verified.");
    } catch { setNotice("The records gateway could not be reached."); }
    finally { setBusy(false); }
  }

  async function completeInvestigation() {
    setBusy(true);
    try {
      const result = await revealFinal();
      if (result.ok && result.revelation) { setRevelation(result.revelation); setFinalSeal(result.finalSeal || ""); }
      else setNotice(result.error || "The final review is not yet available.");
    } catch { setNotice("The records gateway could not be reached."); }
    finally { setBusy(false); }
  }

  if (loading) return <div className="loading-screen"><div className="loader-mark">MM</div><p>Establishing secure archive session…</p></div>;

  return <div className="app-shell">
    <AnimatePresence mode="wait">
      {!entered ? <motion.main key="landing" className="landing" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}>
        <div className="rain" />
        <header className="landing-top"><div className="brand"><span className="brand-seal">M</span><span>MIAMI METRO<br/><small>POLICE DEPARTMENT</small></span></div><span className="top-class">RESTRICTED ARCHIVE / 2013</span></header>
        <section className="landing-center">
          <div className="eyebrow"><span className="status-dot"/> ARCHIVE NODE 04 / CONNECTION AVAILABLE</div>
          <h1>DARK<br/><em>PASSENGER</em></h1>
          <p className="tagline">EVERY MONSTER HAS A STORY.<br/>EVERY STORY LEAVES A TRACE.</p>
          <div className="access-panel">
            <div className="panel-heading"><LockKeyhole size={15}/> RESTRICTED RECORDS ACCESS</div>
            <div className="access-row"><span>CASE REFERENCE</span><strong>IR-13-001 / HC-08-117</strong></div>
            <div className="access-row"><span>CLASSIFICATION</span><strong className="red-text">SEALED — INTERNAL REVIEW</strong></div>
            <div className="access-row"><span>ARCHIVE STATUS</span><strong>PARTIAL RECOVERY</strong></div>
            <button className="primary-button" onClick={() => setEntered(true)}>ACCESS ARCHIVE <ArrowRight size={16}/></button>
            <p className="fine-print">AUTHORIZED REVIEW SESSION · ACTIVITY MAY BE RECORDED</p>
          </div>
        </section>
        <footer className="landing-footer"><span>MIAMI, FLORIDA</span><span>RECORDS INTEGRITY DIVISION</span><span>BUILD 4.13.08</span></footer>
      </motion.main> : <motion.div key="archive" className="workspace" initial={{opacity:0,y:8}} animate={{opacity:1,y:0}}>
        <aside className="sidebar">
          <div className="side-brand"><span className="brand-seal">M</span><div>MIAMI METRO<small>INVESTIGATIVE ARCHIVE</small></div></div>
          <div className="case-label">ACTIVE REVIEW FILE</div>
          <div className="case-number">IR-13-001</div>
          <div className="side-status"><span className="status-dot"/> ARCHIVE PARTIALLY RECOVERED</div>
          <nav className="chapter-nav">
            <div className="nav-caption">INVESTIGATION FILES</div>
            {chapters.map(c => {
              const unlocked = c.id <= (progress.currentChapter || 1);
              const done = c.questions.every(q => completed.includes(q.id));
              return <button key={c.id} disabled={!unlocked} className={`chapter-link ${chapter===c.id?"active":""} ${!unlocked?"locked":""}`} onClick={() => {setChapter(c.id);setSelectedDoc(null);setActiveQuestion(null);}}>
                <span className="chapter-index">{done?<Check size={13}/>:String(c.id).padStart(2,"0")}</span><span>{c.title}<small>{c.subtitle}</small></span>{!unlocked?<LockKeyhole size={13}/>:<ChevronRight size={14}/>}
              </button>;
            })}
          </nav>
          <div className="sidebar-bottom"><ShieldAlert size={15}/><span>CONFIDENTIAL<br/><small>UNAUTHORIZED DISCLOSURE PROHIBITED</small></span></div>
        </aside>
        <main className="main-area">
          <header className="topbar"><div className="crumb">RECORDS INTEGRITY <ChevronRight size={13}/> <b>{current.title.toUpperCase()}</b></div><div className="topbar-right"><span><Activity size={14}/> LIVE ARCHIVE</span><span className="user-chip">REVIEW SESSION / 04</span></div></header>
          <div className="content-wrap">
            <div className="page-heading"><div><div className="eyebrow">CASE IR-13-001 <span className="muted">/ MIAMI, FL / 2013</span></div><h2>{current.title}</h2><p>{current.summary}</p></div><div className="classification"><span>CLASSIFICATION</span><b>SEALED REVIEW</b></div></div>
            <div className="metrics">
              <div><FileText/><span>RECORDS RECOVERED</span><b>{completed.length.toString().padStart(2,"0")} / 18</b></div>
              <div><Fingerprint/><span>EVIDENCE CORRELATED</span><b>{Math.min(18,completed.length).toString().padStart(2,"0")} REFERENCES</b></div>
              <div><Clock3/><span>LAST ARCHIVE UPDATE</span><b>04 SEP 2013 · 12:00</b></div>
            </div>
            <div className="two-column">
              <section className="records-section">
                <div className="section-head"><div><span className="section-kicker">DOCUMENT REGISTER</span><h3>Available records</h3></div><span className="count">{visibleDocs.length} DOCUMENTS</span></div>
                <div className="document-list">
                  {visibleDocs.map(d => <button className={`document-row ${selectedDoc?.id===d.id?"selected":""}`} key={d.id} onClick={() => setSelectedDoc(d)}>
                    <div className="doc-icon"><FileText size={17}/></div><div className="doc-info"><b>{d.title}</b><small>{d.id} · {d.department}</small></div><span className="doc-date">{d.created.slice(0,10)}</span><ChevronRight size={15}/>
                  </button>)}
                </div>
                <div className="map-panel"><div className="section-head"><div><span className="section-kicker">GEOGRAPHIC INDEX</span><h3>Waterfront sector</h3></div><MapPin size={17}/></div><div className="map-art"><div className="map-grid"/><span className="map-label label-one">MIAMI RIVER</span><span className="map-label label-two">PIER 14</span><span className="map-label label-three">B-12</span><span className="map-pin pin-one"/><span className="map-pin pin-two"/><span className="map-pin pin-three"/><span className="map-road road-one"/><span className="map-road road-two"/></div><p className="map-note">SCHEMATIC INDEX · SERVICE BERTH B-12 OMITTED FROM PUBLIC MARINA DIAGRAM</p></div>
              </section>
              <section className="right-column">
                <div className="detail-panel">
                  {selectedDoc ? <><div className="section-head"><div><span className="section-kicker">DOCUMENT VIEWER / {selectedDoc.id}</span><h3>{selectedDoc.title}</h3></div><button className="icon-button" onClick={() => setSelectedDoc(null)}><X size={16}/></button></div><div className="doc-meta"><span>{selectedDoc.department}</span><span>{selectedDoc.created}</span><span>{selectedDoc.classification}</span></div><pre className="document-body">{selectedDoc.body}</pre><div className="crossrefs">CROSS-REFERENCES: {selectedDoc.refs.join(" · ")}</div></> :
                    <div className="empty-document"><Archive size={28}/><b>Select a record</b><span>Choose an item from the document register to inspect its contents and cross-references.</span></div>}
                </div>
                <div className="question-panel">
                  <div className="section-head"><div><span className="section-kicker">RECORD RECONCILIATION</span><h3>Outstanding findings</h3></div><span className="count">{current.questions.filter(q=>!completed.includes(q.id)).length} OPEN</span></div>
                  {current.questions.map(q => <div className={`question-row ${completed.includes(q.id)?"resolved":""}`} key={q.id}>
                    <div className="q-number">{completed.includes(q.id)?<Check size={13}/>:q.id}</div><div className="q-copy"><b>{q.prompt}</b><small>{q.context}</small>{activeQuestion===q.id && <div className="answer-entry"><input value={answer} onChange={e=>setAnswer(e.target.value)} onKeyDown={e=>e.key==="Enter"&&answerQuestion()} placeholder="Enter verified finding…" autoFocus/><button disabled={busy||!answer.trim()} onClick={answerQuestion}>{busy?"VERIFYING":"VERIFY"}</button></div>}</div><button className="resolve-button" disabled={completed.includes(q.id)} onClick={()=>{setActiveQuestion(activeQuestion===q.id?null:q.id);setAnswer("");}}>{completed.includes(q.id)?"VERIFIED":activeQuestion===q.id?"CLOSE":"REVIEW"}</button>
                  </div>)}
                  {notice && <div className="notice">{notice}</div>}
                </div>
              </section>
            </div>
            <div className="bottom-nav"><button disabled={chapter===1} onClick={()=>{setChapter(chapter-1);setSelectedDoc(null)}}><ArrowLeft size={15}/> PREVIOUS FILE</button><span>INVESTIGATION STATUS: <b>{progress.complete?"COMPLETE":"IN PROGRESS"}</b></span><button disabled={chapter>=6 || (progress.currentChapter||1)<chapter+1} onClick={()=>{setChapter(chapter+1);setSelectedDoc(null)}}>NEXT FILE <ArrowRight size={15}/></button></div>
            {progress.complete && <div className="final-review"><div><span className="section-kicker">INDEPENDENT REVIEW</span><h3>All records reconciled</h3><p>The archive has accepted all required findings. The final memorandum is available for review.</p></div><button className="primary-button" onClick={completeInvestigation} disabled={busy}>OPEN FINAL MEMORANDUM <ArrowRight size={15}/></button></div>}
          </div>
        </main>
      </motion.div>}
    </AnimatePresence>
    {revelation && <div className="modal-backdrop"><div className="revelation-modal"><button className="modal-close" onClick={()=>setRevelation("")}><X/></button><span className="section-kicker">MIAMI METRO / FINAL INTEGRITY FINDING</span><h2>THE PASSENGER<br/><em>WAS NEVER A PERSON.</em></h2><p>{revelation}</p><div className="final-secret"><span>RECOVERED ARCHIVE SEAL</span><b>{finalSeal}</b></div><button className="primary-button" onClick={()=>window.location.assign(FORM_URL)}>SUBMIT FINAL REPORT <ArrowRight size={16}/></button><small>External review destination. No information will be submitted automatically.</small></div></div>}
  </div>;
}
