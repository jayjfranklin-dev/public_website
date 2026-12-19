/* eslint-disable @next/next/no-img-element */
import { profile } from "@/content/profile";

/**
 * A made-up early-2000s social profile page, shown as the intro on the home page.
 * Pure markup with no hooks, so it can be cloned into glass shards when it shatters.
 * The look is a generic 2002-era homepage, not any real site's branding.
 */

const first = profile.name.split(" ")[0];

const top8 = [
  { name: "xX_Qubit_Xx", face: "⚛️", bg: "#ff3cac" },
  { name: "Supercomputer", face: "🖥️", bg: "#2b86c5" },
  { name: "Lab Robot", face: "🤖", bg: "#7cfc00" },
  { name: "The Cloud", face: "☁️", bg: "#00e5ff" },
  { name: "Rubber Duck", face: "🦆", bg: "#ffd200" },
  { name: "Penguin", face: "🐧", bg: "#b388ff" },
  { name: "~*floppy*~", face: "💾", bg: "#ff7a00" },
  { name: "Pager", face: "📟", bg: "#ff4d4d" },
];

const comments = [
  { from: "Lab Robot", face: "🤖", when: "12/19/2002 1:37 AM", text: "thx 4 the add!!! ur page is SO kewl" },
  { from: "The Cloud", face: "☁️", when: "12/18/2002 11:02 PM", text: "omg ur gonna move EVERYTHING 2 me someday. i can feel it" },
  { from: "Rubber Duck", face: "🦆", when: "12/17/2002 4:20 PM", text: "...quack. (it was the semicolon)" },
];

export function RetroPage() {
  return (
    <div className="retro-page">
      <div className="retro-topbar">
        <span className="retro-brand">
          net<b>pals</b>
          <i>.net</i>
        </span>
        <span className="retro-search">
          <span className="retro-input">search people…</span>
          <span className="retro-btn">Go!</span>
        </span>
      </div>
      <div className="retro-nav">
        Home | Browse | Friends | Blog | Music | Guestbook | Webrings | Chat | Help
      </div>

      <div className="retro-marquee" aria-hidden>
        <span>
          ~*~ WeLcOmE 2 {first.toUpperCase()}&apos;s PaGe!!! ~*~ click ANYWHERE 2 enter my REAL site ~*~ sign my guestbook ~*~ thx 4 visiting ~*~
        </span>
      </div>

      <div className="retro-cols">
        {/* Left column */}
        <div className="retro-left">
          <div className="retro-box retro-id">
            <h1 className="retro-name">{profile.name}</h1>
            <div className="retro-id-row">
              <img src="/portrait.jpg" alt="" className="retro-photo" />
              <div className="retro-id-text">
                <p className="retro-quote">&quot;building the future 1 server at a time&quot;</p>
                <p>Age: 404<br />Location: the cloud ☁️</p>
                <p>
                  <span className="retro-online">
                    <span className="retro-dot" /> Online Now!
                  </span>
                </p>
                <p className="retro-small">
                  Last Login:
                  <br />
                  12/19/2002
                </p>
              </div>
            </div>
            <p className="retro-mood">
              <b>Mood:</b> optimistic 🤖
            </p>
            <p className="retro-small">
              View My: <u>Pics</u> | <u>Videos</u> | <u>Servers</u>
            </p>
          </div>

          <div className="retro-box">
            <div className="retro-head">Contacting {first}</div>
            <div className="retro-contact">
              <span>📧 Send Msg</span>
              <span>➕ Add 2 Buddy List</span>
              <span>💬 IM Me</span>
              <span>📖 Sign Guestbook</span>
              <span>👉 Poke</span>
              <span>⭐ Rate Me!</span>
            </div>
          </div>

          <div className="retro-box retro-player">
            <div className="retro-now">♫ Now Playing</div>
            <div className="retro-track">dialup_handshake_REMIX.mp3</div>
            <div className="retro-bar">
              <span />
            </div>
            <div className="retro-ctrls">▶ ❚❚ ■ ⏮ ⏭</div>
          </div>

          <div className="retro-box">
            <div className="retro-head">{first}&apos;s Interests</div>
            <table className="retro-table">
              <tbody>
                <tr>
                  <th>General</th>
                  <td>supercomputers, quantum stuff, AI, building things that actually work</td>
                </tr>
                <tr>
                  <th>Music</th>
                  <td>56k modem handshakes, server fans at 3am</td>
                </tr>
                <tr>
                  <th>Movies</th>
                  <td>Hackers, The Matrix, WarGames, Sneakers</td>
                </tr>
                <tr>
                  <th>Books</th>
                  <td>The Cuckoo&apos;s Egg</td>
                </tr>
                <tr>
                  <th>Heroes</th>
                  <td>Grace Hopper, Alan Turing</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="retro-box">
            <div className="retro-head">{first}&apos;s Details</div>
            <table className="retro-table">
              <tbody>
                <tr>
                  <th>Status</th>
                  <td>in a committed relationship w/ uptime</td>
                </tr>
                <tr>
                  <th>Here for</th>
                  <td>Networking (the TCP/IP kind)</td>
                </tr>
                <tr>
                  <th>Occupation</th>
                  <td>{profile.title}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Right column */}
        <div className="retro-right">
          <div className="retro-box retro-ext">
            <b>You and {first} are only 1 click apart!!</b>
            <span className="retro-small"> (seriously. click anywhere.)</span>
          </div>

          <div className="retro-box">
            <div className="retro-head retro-head-b">
              {first}&apos;s Latest Blog Entry <span className="retro-small">[Subscribe 2 this Blog]</span>
            </div>
            <ul className="retro-blog">
              <li>
                my new website is almost done!!! <u>(view more)</u>
              </li>
              <li>
                anyone else think this &quot;AI&quot; thing is gonna be big??? <u>(view more)</u>
              </li>
              <li>
                how 2 keep a whole college online from home <u>(view more)</u>
              </li>
            </ul>
          </div>

          <div className="retro-box">
            <div className="retro-head retro-head-b">{first}&apos;s Blurbs</div>
            <h3 className="retro-sub">About me:</h3>
            <p>
              hi!!! i&apos;m {first}. i build big computers and teach them 2 think. i&apos;ve wired a quantum computer into a
              supercomputer, kept a whole engineering college online thru a pandemic, and now i run AI, data, and HPC
              for a bunch of scientists. <b>this page is NOT my real site.</b> click anywhere and it&apos;ll
              <span className="retro-rainbow"> SHATTER </span> 2 show u the real one. trust me. 😎
            </p>
            <h3 className="retro-sub">Who I&apos;d like to meet:</h3>
            <p>ppl building AI that actually ships. also whoever invented the 404 page. u r a legend.</p>
          </div>

          <div className="retro-box">
            <div className="retro-head retro-head-b">
              {first}&apos;s Friend Space <span className="retro-small">{first} has 1,024 friends.</span>
            </div>
            <div className="retro-top8">
              {top8.map((f) => (
                <div key={f.name} className="retro-friend">
                  <span className="retro-friend-name">{f.name}</span>
                  <span className="retro-face" style={{ background: f.bg }}>
                    {f.face}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="retro-box">
            <div className="retro-head retro-head-b">
              {first}&apos;s Friends Comments <span className="retro-small">Displaying 3 of 1,337 comments</span>
            </div>
            <div className="retro-comments">
              {comments.map((c) => (
                <div key={c.from} className="retro-comment">
                  <div className="retro-comment-who">
                    <span className="retro-face retro-face-sm">{c.face}</span>
                    <u>{c.from}</u>
                  </div>
                  <div>
                    <div className="retro-comment-when">{c.when}</div>
                    <div>{c.text}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="retro-footer">
        <div className="retro-construction">🚧 UNDER CONSTRUCTION 🚧</div>
        <p>
          You are visitor #<span className="retro-counter">0002003</span>
        </p>
        <p className="retro-small">
          © 2002 netpals.net · best viewed in 800×600 with Netscape Navigator 4 · made w/ Notepad
        </p>
      </div>

      <div className="retro-hint" aria-hidden>
        ✨ click anywhere 2 enter ✨
      </div>
    </div>
  );
}
