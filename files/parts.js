window.__parts = 1;
(() => {
  const $ = (s) => document.querySelector(s),
    $$ = (s) => [...document.querySelectorAll(s)],
    w = (ms) => new Promise((r) => setTimeout(r, ms));
  const pop = (el) => {
    if (!el) return;
    el.classList.remove("pop");
    void el.offsetWidth;
    el.classList.add("pop");
  };
  const M = (e) => e.closest(".pg").querySelector(".msg");
  const T = (n, f) => {
    try {
      f();
    } catch (e) {
      console.error("parts.js [" + n + "]", e);
    }
  };
  const chips = (id, L) => {
    const e = document.getElementById(id);
    if (e)
      L.forEach(([a, b, m]) => {
        const s = document.createElement("span");
        s.dataset.m = m;
        s.tabIndex = 0;
        s.innerHTML = a + (b ? "<small>" + b + "</small>" : "");
        e.append(s);
      });
  };
  const bindMsgs = (root = document) => {
    root.querySelectorAll("[data-m]").forEach((e) => {
      if (e._mb) return;
      e._mb = 1;
      const h = () => {
        const m = M(e);
        if (!m || m.dataset.cur === e.dataset.m) return;
        m.dataset.cur = e.dataset.m;
        e.parentElement
          .querySelectorAll("[data-m]")
          .forEach((x) => x.classList.remove("on"));
        e.classList.add("on");
        typeText(m, e.dataset.m);
      };
      e.onmouseenter = h;
      e.onclick = h;
      e.onkeydown = (ev) => {
        if (ev.key === "Enter" || ev.key === " ") {
          ev.preventDefault();
          h();
        }
      };
    });
  };
  const stackView = (el, items, prev, ebpIdx = -1) => {
    el.innerHTML = "";
    items.forEach((t, i) => {
      const d = document.createElement("div");
      d.className =
        "cell surface" +
        (i === items.length - 1 ? " top" : "") +
        (i === ebpIdx ? " ebp" : "") +
        (i === items.length - 1 && items.length > prev ? " drop" : "");
      d.textContent = t;
      el.append(d);
    });
  };

  T("chips", () => {
    chips("ladder", [
      [
        "C / Python",
        "top layer",
        "The code you write. Easy for humans, impossible for a CPU to read directly.",
      ],
      [
        "Assembly",
        "one line = one instruction",
        "The compiler turns your code into CPU instructions. Still readable text.",
      ],
      [
        "Machine code",
        "bytes",
        "The assembler encodes every assembly line into raw hex bytes.",
      ],
      [
        "Hardware",
        "gates and wires",
        "The CPU fetches those bytes and moves electrons. That is the real execution.",
      ],
    ]);
    chips("regs", [
      [
        "%eax",
        "ID 0",
        "General purpose. Function results are returned in %eax.",
      ],
      ["%ecx", "ID 1", "General purpose register, often used as a counter."],
      ["%edx", "ID 2", "General purpose register, often used for data."],
      ["%ebx", "ID 3", "General purpose register, saved by the callee."],
      [
        "%esp",
        "ID 4",
        "Stack pointer. It always points to the top of the stack.",
      ],
      [
        "%ebp",
        "ID 5",
        "Frame pointer. It marks the base of the current stack frame.",
      ],
      ["%esi", "ID 6", "General purpose register, the source index."],
      ["%edi", "ID 7", "General purpose register, the destination index."],
      [
        "none",
        "ID F",
        "Register ID F means no register is used in this slot.",
      ],
    ]);
    chips("ops", [
      ["halt", "00", "Stops the processor. 1 byte."],
      ["nop", "10", "Does nothing for one cycle. 1 byte."],
      ["rrmovl", "20", "Copy register to register. 2 bytes."],
      ["irmovl", "30", "Load a constant into a register. 6 bytes."],
      ["rmmovl", "40", "Store a register into memory. 6 bytes."],
      ["mrmovl", "50", "Load from memory into a register. 6 bytes."],
      ["OPl", "6x", "add, sub, and, xor. 2 bytes. Sets the flags."],
      ["jXX", "7x", "Jump, optionally on a condition. 5 bytes."],
      ["call", "80", "Push the return address and jump. 5 bytes."],
      ["ret", "90", "Pop the return address into PC. 1 byte."],
      ["pushl", "A0", "Push a register on the stack. 2 bytes."],
      ["popl", "B0", "Pop the stack into a register. 2 bytes."],
    ]);
    chips("mmap", [
      [
        "Stack",
        "grows downward",
        "Function frames live here. It starts at a high address and grows down.",
      ],
      ["Free space", "", "Unused memory between the stack and the heap."],
      [
        "Heap",
        "grows upward",
        "Memory you request at run time, for example with malloc.",
      ],
      ["Data", "globals", "Global and static variables."],
      ["Code", "instructions", "Your program bytes. The PC points in here."],
    ]);
    chips("anat", [
      [
        "Argument 2",
        "12(%ebp)",
        "The second argument sits above the return address.",
      ],
      ["Argument 1", "8(%ebp)", "The first argument pushed by the caller."],
      [
        "Return address",
        "4(%ebp)",
        "Pushed by call. ret jumps here when the function ends.",
      ],
      [
        "Saved %ebp",
        "0(%ebp), %ebp points here",
        "The caller frame base, saved so it can be restored.",
      ],
      [
        "Local variable",
        "-4(%ebp), %esp points here",
        "Space for this function's own variables.",
      ],
    ]);
    chips("seq", [
      ["Fetch", "1", "Read the instruction bytes at PC and compute valP."],
      ["Decode", "2", "Read up to two registers: valA and valB."],
      ["Execute", "3", "The ALU computes valE and sets the flags."],
      ["Memory", "4", "Read or write data memory if the instruction needs it."],
      ["Write-back", "5", "Write up to two results back to the registers."],
      ["PC update", "6", "Set PC to valP, or to a jump target."],
    ]);
    chips("cof", [
      [
        "Brew",
        "Fetch",
        "Fetch: grind the beans, read the instruction from memory.",
      ],
      ["Pour", "Decode", "Decode: pour into the cup, read the operands."],
      ["Sip", "Execute", "Execute: the real work happens now."],
      [
        "Win",
        "Write-back",
        "Write-back: the result is saved. Coffee for the winners.",
      ],
    ]);
    const mm = $("#mmap");
    if (mm) {
      mm.children[0].classList.add("gd");
      mm.children[2].classList.add("gu");
    }
    bindMsgs();
  });

  T("part1", () => {
    const tr = $("#translate");
    if (tr) {
      let busy = 0;
      tr.onclick = async () => {
        if (busy) return;
        busy = 1;
        const bx = $$(".stage-box"),
          ar = $$(".pipe .wave");
        bx.forEach((b) => b.classList.remove("on"));
        ar.forEach((a) => a.classList.remove("hot"));
        for (let i = 0; i < bx.length; i++) {
          await w(i ? 800 : 0);
          bx[i].classList.add("on");
          if (ar[i]) ar[i].classList.add("hot");
        }
        typeText(
          M(tr),
          "The compiler turns C into assembly. The assembler encodes assembly into bytes. The CPU runs the bytes.",
        );
        busy = 0;
      };
    }

    const encGrid = $("#enc-cards");
    if (encGrid) {
      const ENC = {
        irmov3: {
          cards: [
            ["Action (Byte 0)", "3 : 0", "irmovl = opcode 3, fn 0 → 30"],
            ["Registers (Byte 1)", "F : 0", "no src (F), dst %eax (0) → f0"],
            ["Constant (Bytes 2–5)", "$3", "3 in little-endian → 03 00 00 00"],
          ],
          bytes: [
            ["30", "#141517", "30 = irmovl (icode 3, ifun 0). Move a constant into a register."],
            ["f0", "#3a3c42", "f0 = F (no source register), 0 (destination is %eax)."],
            ["03", "#5a5d66", "03 = lowest byte of constant 3 (little-endian)."],
            ["00", "#5a5d66", "00 = byte 1 of constant 3 (0x00000003)."],
            ["00", "#5a5d66", "00 = byte 2 of constant 3 (0x00000003)."],
            ["00", "#5a5d66", "00 = highest byte of constant 3 (0x00000003)."],
          ],
          steps: [
            [[0], "Step 1 (Action): irmovl gets opcode 3, function 0 → byte 30."],
            [[1], "Step 2 (Registers): no source (F) + %eax (0) → byte f0."],
            [[2, 3, 4, 5], "Step 3 (Constant): $3 is written backwards → 03 00 00 00."],
          ],
        },
        irmov4: {
          cards: [
            ["Action (Byte 0)", "3 : 0", "irmovl = opcode 3, fn 0 → 30"],
            ["Registers (Byte 1)", "F : 3", "no src (F), dst %ebx (3) → f3"],
            ["Constant (Bytes 2–5)", "$4", "4 in little-endian → 04 00 00 00"],
          ],
          bytes: [
            ["30", "#141517", "30 = irmovl (icode 3, ifun 0)."],
            ["f3", "#3a3c42", "f3 = F (no source register), 3 (destination is %ebx)."],
            ["04", "#5a5d66", "04 = lowest byte of constant 4 (little-endian)."],
            ["00", "#5a5d66", "00 = byte 1 of constant 4 (0x00000004)."],
            ["00", "#5a5d66", "00 = byte 2 of constant 4 (0x00000004)."],
            ["00", "#5a5d66", "00 = highest byte of constant 4 (0x00000004)."],
          ],
          steps: [
            [[0], "Step 1 (Action): irmovl gets opcode 3, function 0 → byte 30."],
            [[1], "Step 2 (Registers): no source (F) + %ebx (3) → byte f3."],
            [[2, 3, 4, 5], "Step 3 (Constant): $4 is written backwards → 04 00 00 00."],
          ],
        },
        addl: {
          cards: [
            ["Action (Byte 0)", "6 : 0", "OPl (6) + add (0) → 60"],
            ["Registers (Byte 1)", "3 : 0", "src %ebx (3), dst %eax (0) → 30"],
            ["Constant (Bytes 2–5)", "None", "addl uses only registers (2 bytes total)"],
          ],
          bytes: [
            ["60", "#141517", "60 = OPl (6) with add (0). Adds two registers and sets flags."],
            ["30", "#3a3c42", "30 = rA is 3 (%ebx) and rB is 0 (%eax)."],
          ],
          steps: [
            [[0], "Step 1 (Action): OPl add gets icode 6, ifun 0 → byte 60."],
            [[1], "Step 2 (Registers): %ebx (3) + %eax (0) → byte 30. Done in 2 bytes!"],
          ],
        },
      };

      let curKey = "irmov3",
        animTok = 0;
      const bytesBox = $("#enc-bytes"),
        encRun = $("#enc-run"),
        msg = M(encGrid);

      const renderEnc = (key) => {
        curKey = key;
        animTok++;
        const d = ENC[key];
        $$("#enc-pick [data-enc]").forEach((b) =>
          b.classList.toggle("on", b.dataset.enc === key),
        );
        encGrid.innerHTML = d.cards
          .map(
            ([t, v, s]) =>
              '<div class="enc-card on"><small>' +
              t +
              "</small><b>" +
              v +
              "</b><span>" +
              s +
              "</span></div>",
          )
          .join("");
        bytesBox.innerHTML = d.bytes
          .map(
            ([hx, col, m]) =>
              '<span style="--k:' +
              col +
              '" tabindex="0" data-m="' +
              m +
              '">' +
              hx +
              "</span>",
          )
          .join("");
        bindMsgs(bytesBox);
        msg.dataset.cur = "";
        typeText(msg, "Hover or click a byte, or press Watch it encode.");
      };

      $$("#enc-pick [data-enc]").forEach(
        (b) => (b.onclick = () => renderEnc(b.dataset.enc)),
      );

      encRun.onclick = async () => {
        const tok = ++animTok;
        const d = ENC[curKey],
          cards = $$("#enc-cards .enc-card"),
          bs = $$("#enc-bytes span");
        cards.forEach((c) => c.classList.remove("on"));
        bs.forEach((b) => b.classList.remove("on"));
        for (let i = 0; i < d.steps.length; i++) {
          if (tok !== animTok) return;
          const [ix, txt] = d.steps[i];
          if (cards[i]) {
            cards[i].classList.add("on");
            pop(cards[i]);
          }
          ix.forEach((j) => {
            if (bs[j]) {
              bs[j].classList.add("on");
              pop(bs[j]);
            }
          });
          typeText(msg, txt);
          await w(1800);
        }
        if (tok === animTok && cards[2] && d.steps.length === 2) {
          cards[2].classList.add("on");
        }
      };

      renderEnc("irmov3");
    }

    const stb = $("#store");
    if (stb) {
      let busy = 0;
      stb.onclick = async () => {
        if (busy) return;
        busy = 1;
        const c = $$("#mem .reg b"),
          chunks = $$("#le-src .hexchunk");
        c.forEach((b) => {
          b.textContent = "--";
          b.parentElement.classList.remove("on");
        });
        chunks.forEach((ch) => ch.classList.remove("on"));
        const order = [
          [3, "78", "0x100"],
          [2, "56", "0x101"],
          [1, "34", "0x102"],
          [0, "12", "0x103"],
        ];
        for (let i = 0; i < order.length; i++) {
          const [srcIdx, val, addr] = order[i];
          chunks.forEach((ch) => ch.classList.remove("on"));
          chunks[srcIdx].classList.add("on");
          await w(650);
          c[i].textContent = val;
          c[i].parentElement.classList.add("on");
          pop(c[i].parentElement);
          typeText(M(stb), val + " moves into lowest available address " + addr + ".");
        }
        chunks.forEach((ch) => ch.classList.remove("on"));
        typeText(
          M(stb),
          "Done! Least significant byte (78) lives at the lowest address (0x100).",
        );
        busy = 0;
      };
    }
  });

  T("part2", () => {
    const run = $("#run"),
      runStep = $("#runstep");
    if (run) {
      const S = [
        ["Fetch", "Bring the instruction from RAM", "RAM → CPU: ADD 5 + 3"],
        ["Decode", "Read the register inputs", "Reg A = 5, Reg B = 3"],
        ["Execute (ALU)", "The ALU adds the numbers", "ALU: 5 + 3 → 8"],
        ["Write-back", "Save the result in a register", "Reg A ← 8"],
      ];
      let busy = 0,
        stepIdx = 0;
      const showStage = (idx) => {
        const [n, t, p] = S[idx];
        $$("#p2-flow .flow-card, #p2-flow .flow-beam").forEach((e) => e.classList.remove("on"));
        const card = $("#fc-" + idx);
        if (card) card.classList.add("on");
        if (idx > 0) {
          const beam = $("#fb-" + (idx - 1));
          if (beam) beam.classList.add("on");
        }
        $("#pkt").textContent = p;
        pop($("#pkt"));
        $("#stg").innerHTML = '<b style="color:var(--accent)">' + n + "</b>: " + t;
      };
      run.onclick = async () => {
        if (busy) return;
        busy = 1;
        for (let i = 0; i < S.length; i++) {
          showStage(i);
          await w(1650);
        }
        $("#pkt").textContent = "Signal: cycle complete (%eax = 7)";
        stepIdx = 0;
        busy = 0;
      };
      if (runStep) {
        runStep.onclick = () => {
          if (busy) return;
          showStage(stepIdx);
          stepIdx = (stepIdx + 1) % S.length;
        };
      }
    }

    const fb = $("#fetchb");
    if (fb) {
      let busy = 0;
      const cells = $$("#fslots .slot-card"),
        dc = $$("#fdec .dcard"),
        m = M(fb);
      const cellMsgs = [
        "Card 1: Put 5 in Box A.",
        "Card 2: Put 3 in Box B.",
        "Card 3: Add 5 + 3.",
      ];
      cells.forEach((c, idx) => {
        c.onclick = () => {
          cells.forEach((x) => x.classList.remove("on", "pc"));
          c.classList.add("on");
          if ($("#fetched-line")) $("#fetched-line").textContent = c.querySelector("b").textContent;
          typeText(m, cellMsgs[idx]);
        };
      });
      fb.onclick = async () => {
        if (busy) return;
        busy = 1;
        cells.forEach((b) => b.classList.remove("on", "pc"));
        dc.forEach((d) => d.classList.remove("on"));
        const G = [
          [[0], 0, "1. Kaam", "Put", "kya karna hai?", "Pehle CPU dekhta hai: number rakhna hai."],
          [[1], 1, "2. Box", "Box A", "kahan rakhna hai?", "Phir CPU box chunta hai: Box A."],
          [[2], 2, "3. Number", "5", "which number?", "Finally, the CPU picks the number: 5."],
        ];
        for (const [ix, cardIdx, sm, big, sub, txt] of G) {
          cells.forEach((b) => b.classList.remove("on", "pc"));
          cells[ix[0]].classList.add("pc");
          if ($("#fetched-line")) $("#fetched-line").textContent = cells[ix[0]].querySelector("b").textContent;
          ix.forEach((j) => cells[j].classList.add("on"));
          const card = dc[cardIdx];
          card.querySelector("small").textContent = sm;
          card.querySelector("b").textContent = big;
          card.querySelector("span").textContent = sub;
          card.classList.add("on");
          pop(card);
          typeText(m, txt);
          await w(1900);
        }
        busy = 0;
      };
    }

    const db = $("#decb");
    if (db) {
      let busy = 0;
      db.onclick = async () => {
        if (busy) return;
        busy = 1;
        const m = M(db);
        $$(".reg.on").forEach((e) => e.classList.remove("on"));
        $("#d-a b").textContent = "?";
        $("#d-b b").textContent = "?";
        typeText(m, "The CPU checks the boxes: Box A has 5, Box B has 3.");
        $("#d-ebx").classList.add("on");
        $("#d-eax").classList.add("on");
        await w(1600);
        $("#d-a b").textContent = "4";
        pop($("#d-a"));
        typeText(m, "The first number, 5, is out!");
        await w(900);
        $("#d-b b").textContent = "3";
        pop($("#d-b"));
        typeText(m, "The second number, 3, is out too. Both are ready for the ALU!");
        busy = 0;
      };
    }

    const ia = $("#ia");
    if (ia) {
      const ib = $("#ib"),
        sy = { add: "+", sub: "−", mul: "×", div: "÷" };
      let op = "add";
      const calc = () => {
        const a = +ia.value,
          b = +ib.value | 0;
        let r,
          of = 0;
        if (op === "add") {
          r = (b + a) | 0;
          of = +((a > 0 && b > 0 && r < 0) || (a < 0 && b < 0 && r >= 0));
        } else if (op === "sub") {
          r = (b - a) | 0;
          of = +(b < 0 !== a < 0 && r < 0 !== b < 0);
        } else if (op === "mul") r = b * a;
        else if (op === "div") r = a === 0 ? 0 : b / a;
        const zf = +(r === 0),
          sf = +(r < 0);
        $("#opc").textContent = sy[op];
        $("#res b").textContent = r;
        pop($("#res"));
        if ($("#fz")) $("#fz").textContent = zf;
        if ($("#fs")) $("#fs").textContent = sf;
        if ($("#fo")) $("#fo").textContent = of;
        const mzf = $("#m-zf"),
          msf = $("#m-sf"),
          mof = $("#m-of");
        if (mzf) {
          mzf.textContent = zf ? "ZF=1: result is zero!" : "ZF=0: non-zero";
          mzf.classList.toggle("hi", !!zf);
          msf.textContent = sf ? "SF=1: negative (< 0)" : "SF=0: non-negative";
          msf.classList.toggle("hi", !!sf);
          mof.textContent = of ? "OF=1: signed overflow!" : "OF=0: no overflow";
          mof.classList.toggle("hi", !!of);
        }
      };
      $$("[data-op]").forEach(
        (b) =>
          (b.onclick = () => {
            op = b.dataset.op;
            $$("[data-op]").forEach((x) => x.classList.toggle("on", x === b));
            calc();
          }),
      );
      ia.oninput = ib.oninput = calc;
      calc();
    }

    const tk = $("#track");
    if (tk) {
      let c = 0;
      const T2 = $$("#track .step-card"),
        addrs = ["Register A = 5", "Register B = 3", "ALU result = 8", "Output = 8"],
        pcb = $("#pcbox b");
      const sh = (t) => {
        T2.forEach((e, j) => e.classList.toggle("on", j === c));
        pop(T2[c]);
        if (pcb) {
          pcb.textContent = addrs[c];
          pop($("#pcbox"));
        }
        typeText(M(tk), t);
      };
      $("#nextpc").onclick = () => {
        const prev = addrs[c];
        c = Math.min(c + 1, 3);
        sh("Next: " + addrs[c] + ". The answer moves one step closer to the output.");
      };
      $("#jmp").onclick = () => {
        c = 0;
        sh("Start again: clear the old result and begin with Register A = 5.");
      };
      sh("Start: The CPU puts 5 into Register A.");
    }
  });

  T("part3", () => {
    const sv = $("#sv");
    if (sv) {
      let it = [],
        n = 0;
      const up = (p) => {
        stackView(sv, it, p);
        $("#esp1").textContent =
          "0x" + (0x100 - 4 * it.length).toString(16).padStart(3, "0");
      };
      $("#push").onclick = () => {
        if (it.length >= 6) {
          typeText(M(sv), "Stack preview full! Try popping a value.");
          return;
        }
        const p = it.length;
        const val = ++n * 10;
        it.push("value " + val);
        up(p);
        typeText(
          M(sv),
          "pushl: %esp decreased by 4 → " +
            $("#esp1").textContent +
            " (pushed " +
            val +
            ").",
        );
      };
      $("#pop").onclick = () => {
        if (!it.length) {
          typeText(M(sv), "Stack is empty at 0x100!");
          return;
        }
        const p = it.length;
        const popped = it.pop();
        up(p);
        typeText(
          M(sv),
          "popl: popped " +
            popped +
            ", %esp increased by 4 → " +
            $("#esp1").textContent +
            ".",
        );
      };
      up(0);
    }

    const sk = $("#stack");
    if (sk) {
      const fn = ["main", "sum", "add"];
      let frames = [];
      const up = () => {
        $("#esp").textContent =
          "0x" + (0x100 - frames.length * 12).toString(16).padStart(3, "0");
      };
      $("#call").onclick = () => {
        if (frames.length >= 3) {
          typeText(M(sk), "3 frames stacked! Press Return to unwind.");
          return;
        }
        const name = fn[frames.length];
        const f = document.createElement("div");
        f.className = "frame surface drop";
        f.innerHTML =
          "<b>" +
          name +
          '()</b><span class="slot" data-tip="Where to resume after return">return address</span><span class="slot" data-tip="Caller frame base, saved">saved %ebp</span><span class="slot" data-tip="This function local variables">locals</span>';
        sk.append(f);
        frames.push(f);
        up();
        typeText(M(sk), "Called " + name + "(): pushed a new frame and lowered %esp.");
      };
      $("#ret").onclick = () => {
        const f = frames.pop();
        if (!f) {
          typeText(M(sk), "No active frames left on the stack.");
          return;
        }
        const name = f.querySelector("b").textContent;
        f.classList.add("lift");
        up();
        typeText(M(sk), "Returned from " + name + ": popped frame and restored %esp.");
        setTimeout(() => f.remove(), 500);
      };
    }

    const wk = $("#wk");
    if (wk) {
      const A = "arg 2 = 4",
        B1 = "arg 1 = 3",
        R = "return address",
        E = "saved %ebp";
      const ST = [
        { items: [], esp: "0x100", ebp: "0x120", eax: "?", ebpIdx: -1 },
        { items: [A], esp: "0x0fc", ebp: "0x120", eax: "?", ebpIdx: -1 },
        { items: [A, B1], esp: "0x0f8", ebp: "0x120", eax: "?", ebpIdx: -1 },
        { items: [A, B1, R], esp: "0x0f4", ebp: "0x120", eax: "?", ebpIdx: -1 },
        { items: [A, B1, R, E], esp: "0x0f0", ebp: "0x120", eax: "?", ebpIdx: -1 },
        { items: [A, B1, R, E], esp: "0x0f0", ebp: "0x0f0", eax: "7", ebpIdx: 3 },
        { items: [A, B1, R], esp: "0x0f4", ebp: "0x120", eax: "7", ebpIdx: -1 },
        { items: [A, B1], esp: "0x0f8", ebp: "0x120", eax: "7", ebpIdx: -1 },
      ];
      const MS = [
        "Start: stack is empty (%esp = 0x100, %ebp = 0x120).",
        "pushl $4 : caller pushes argument 2 (4) onto the stack.",
        "pushl $3 : caller pushes argument 1 (3) onto the stack.",
        "call sum : pushes return address and jumps into sum().",
        "pushl %ebp : sum saves the caller's old frame base (0x120).",
        "rrmovl %esp, %ebp : %ebp anchors the new frame (0x0f0). sum computes %eax = 7!",
        "popl %ebp : restores caller's %ebp (0x120) before leaving.",
        "ret : pops return address into PC. Back in main() with %eax = 7!",
      ];
      let k = 0;
      const g = () => {
        const cur = ST[k],
          prevLen = k ? ST[k - 1].items.length : 0;
        stackView($("#wsv"), cur.items, prevLen, cur.ebpIdx);
        $("#w-esp").textContent = cur.esp;
        $("#w-ebp").textContent = cur.ebp;
        $("#w-eax").textContent = cur.eax;
        $$("#wk li").forEach((l, j) => l.classList.toggle("cur", j === k - 1));
        typeText(M(wk), MS[k]);
      };
      $("#wnext").onclick = () => {
        if (k < ST.length - 1) {
          k++;
          g();
        }
      };
      $("#wrst").onclick = () => {
        k = 0;
        g();
      };
      g();
    }
  });

  T("part4", () => {
    const fl = $("#flow");
    if (fl) {
      let busy = 0;
      fl.onclick = async () => {
        if (busy) return;
        busy = 1;
        const c = $$("#seq span"),
          m = M(fl);
        for (const e of c) {
          c.forEach((x) => x.classList.remove("on"));
          e.classList.add("on");
          typeText(m, e.dataset.m);
          await w(1700);
        }
        busy = 0;
      };
    }

    const TB = {
      irmovl: [
        "read 6 bytes: icode:ifun = 3:0, rB, valC",
        "nothing to read from registers",
        "valE = 0 + valC (pass constant through ALU)",
        "no memory access",
        "R[rB] = valE (save constant in register)",
        "PC = valP (PC + 6)",
      ],
      addl: [
        "read 2 bytes: icode:ifun = 6:0, rA, rB",
        "valA = R[rA], valB = R[rB]",
        "valE = valB + valA, set ZF/SF/OF flags",
        "no memory access",
        "R[rB] = valE (save sum in destination register)",
        "PC = valP (PC + 2)",
      ],
      pushl: [
        "read 2 bytes: A0, rA, F",
        "valA = R[rA], valB = R[%esp]",
        "valE = valB + (-4) (reserve 4 bytes on stack)",
        "Mem[valE] = valA (write register to stack)",
        "R[%esp] = valE (update stack pointer)",
        "PC = valP (PC + 2)",
      ],
      call: [
        "read 5 bytes: 80, valC = Dest address",
        "valB = R[%esp]",
        "valE = valB + (-4) (reserve space for return addr)",
        "Mem[valE] = valP (save return address on stack)",
        "R[%esp] = valE (update stack pointer)",
        "PC = valC (jump to function!)",
      ],
    };
    const tabs = $$("[data-t]");
    if (tabs.length) {
      let trTok = 0;
      const sh = (k) => {
        const tok = ++trTok;
        tabs.forEach((b) => b.classList.toggle("on", b.dataset.t === k));
        $$("#tr span").forEach((s, i) =>
          setTimeout(() => {
            if (tok === trTok) typeText(s, TB[k][i], 12);
          }, i * 380),
        );
      };
      tabs.forEach((b) => (b.onclick = () => sh(b.dataset.t)));
      sh("irmovl");
    }

    const sb = $("#stepb");
    if (sb) {
      const P = [
        {
          stages: [
            "Fetch: PC=0x000 → read 30 f0 03 00 00 00, valP=0x006",
            "Decode: no registers needed (rA=F)",
            "Execute: ALU passes valC → valE = 3",
            "Memory: skipped (no RAM access)",
            "Write-back: %eax ← 3",
            "PC update: PC ← 0x006",
          ],
          f: (s) => {
            s.eax = 3;
          },
          pc: 6,
          e: "%eax = 3",
        },
        {
          stages: [
            "Fetch: PC=0x006 → read 30 f3 04 00 00 00, valP=0x00c",
            "Decode: no registers needed (rA=F)",
            "Execute: ALU passes valC → valE = 4",
            "Memory: skipped (no RAM access)",
            "Write-back: %ebx ← 4",
            "PC update: PC ← 0x00c",
          ],
          f: (s) => {
            s.ebx = 4;
          },
          pc: 12,
          e: "%ebx = 4",
        },
        {
          stages: [
            "Fetch: PC=0x00c → read 60 30, valP=0x00e",
            "Decode: valA = %ebx (4), valB = %eax (3)",
            "Execute: ALU computes 3 + 4 = 7, flags ZF=0 SF=0 OF=0",
            "Memory: skipped (no RAM access)",
            "Write-back: %eax ← 7",
            "PC update: PC ← 0x00e",
          ],
          f: (s) => {
            const a = s.ebx | 0,
              b = s.eax | 0,
              r = (b + a) | 0;
            s.eax = r;
            s.ZF = +(r === 0);
            s.SF = +(r < 0);
            s.OF = +((a > 0 && b > 0 && r < 0) || (a < 0 && b < 0 && r >= 0));
          },
          pc: 14,
          e: "%eax = 7, flags updated",
        },
        {
          stages: [
            "Fetch: PC=0x00e → read 00 (halt)",
            "Decode: nothing to read",
            "Execute: nothing to compute",
            "Memory: nothing to access",
            "Write-back: nothing to write",
            "PC update: status ← HLT (program finished!)",
          ],
          f: () => {},
          pc: 14,
          halt: 1,
          e: "status = HLT",
        },
      ];
      const init = () => ({
        eax: 0,
        ecx: 0,
        edx: 0,
        ebx: 0,
        ZF: 0,
        SF: 0,
        OF: 0,
        pc: 0,
        stat: "AOK",
      });
      let s = init(),
        k = 0,
        busy = 0,
        playing = 0,
        runId = 0;
      const detail = $("#sim-detail");
      const draw = (prev) => {
        for (const key of ["eax", "ecx", "edx", "ebx", "ZF", "SF", "OF"]) {
          $("#v-" + key).textContent = s[key];
          if (prev && prev[key] !== s[key])
            pop(
              key.length === 3 && key[0] === "e"
                ? $("#g-" + key)
                : $("#v-" + key),
            );
        }
        $("#pc").textContent = "0x" + s.pc.toString(16).padStart(3, "0");
        $("#stat").textContent = s.stat;
      };
      const step = async () => {
        if (busy || k >= P.length) return false;
        const myRun = runId;
        busy = 1;
        const p = P[k],
          prev = { ...s },
          sp = $$("#stg span");
        $$("#prog li").forEach((l, j) => l.classList.toggle("cur", j === k));
        for (let i = 0; i < 6; i++) {
          if (myRun !== runId) {
            sp.forEach((x) => x.classList.remove("on"));
            busy = 0;
            return false;
          }
          sp[i].classList.add("on");
          if (detail) detail.textContent = p.stages[i];
          if (i === 4) {
            p.f(s);
            draw(prev);
          }
          if (i === 5) {
            s.pc = p.pc;
            if (p.halt) s.stat = "HLT";
            draw(s);
            const r = document.createElement("p");
            r.textContent = $$("#prog li")[k].textContent + "  =>  " + p.e;
            $("#log").append(r);
            $("#log").scrollTop = 999;
          }
          await w(480);
          sp[i].classList.remove("on");
        }
        if (myRun === runId) k++;
        busy = 0;
        return true;
      };
      sb.onclick = () => {
        if (!playing) step();
      };
      $("#playb").onclick = async () => {
        if (playing) return;
        playing = 1;
        const myRun = runId;
        while (k < P.length && playing && myRun === runId) {
          await step();
          await w(250);
        }
        if (myRun === runId) playing = 0;
      };
      $("#resetb").onclick = () => {
        runId++;
        playing = 0;
        busy = 0;
        s = init();
        k = 0;
        $$("#stg span").forEach((x) => x.classList.remove("on"));
        $("#log").innerHTML = "";
        $$("#prog li").forEach((l) => l.classList.remove("cur"));
        if (detail)
          detail.textContent =
            "Press Step or Play to trace the program stage by stage";
        draw(null);
      };
    }
  });

  T("rating", () => {
    const st = $("#stars");
    if (st) {
      st.innerHTML = Array.from(
        { length: 11 },
        (_, i) =>
          '<svg class="star' +
          (i === 10 ? " bonus" : "") +
          '" tabindex="0" data-i="' +
          (i + 1) +
          '" viewBox="0 0 24 24"><path d="M12 1.5l3 7 7.5.6-5.7 4.9 1.8 7.3L12 17.3 5.4 21.3l1.8-7.3L1.5 9.1 9 8.5z"/></svg>',
      ).join("");
      const S = $$("#stars svg");
      let sel = 0,
        done = 0,
        ctimer = null;
      const paint = (n, c) =>
        S.forEach((s, j) => {
          s.classList.toggle(c, j < n);
          if (c === "on")
            s.style.transitionDelay = j < n ? j * 70 + "ms" : "0ms";
        });
      const count = (el, to) => {
        if (ctimer) clearInterval(ctimer);
        let v = 0;
        el.textContent = 0;
        ctimer = setInterval(() => {
          v++;
          el.textContent = v;
          if (v >= to) {
            clearInterval(ctimer);
            ctimer = null;
          }
        }, 70);
      };
      const rain = (n) => {
        const b = $("#boom");
        for (let i = 0; i < n; i++) {
          const d = document.createElement("i");
          d.className = "bean fall";
          d.style.cssText =
            "left:" +
            Math.random() * 100 +
            "%;animation-duration:" +
            (2 + Math.random() * 3) +
            "s;animation-delay:" +
            Math.random() * 2 +
            "s";
          b.append(d);
          setTimeout(() => d.remove(), 7500);
        }
      };
      S.forEach((s) => {
        const pick = () => {
          if (done) return;
          sel = +s.dataset.i;
          paint(sel, "on");
          $("#board").classList.add("on");
          count($("#sc"), sel);
          typeText(
            $("#bl"),
            sel === 11 ? "Special bonus star! 10 plus 1." : "Your rating: " + sel + " / 10",
          );
          showRating();
        };
        s.onmouseenter = () => {
          if (!done) paint(+s.dataset.i, "pv");
        };
        s.onclick = pick;
        s.onkeydown = (ev) => {
          if (ev.key === "Enter" || ev.key === " ") {
            ev.preventDefault();
            pick();
          }
        };
      });
      st.onmouseleave = () => paint(0, "pv");
      const showRating = () => {
        if (!sel || done) return;
        done = 1;
        if (window.coffeeConfetti) window.coffeeConfetti();
        if (sel >= 10) {
          if (window.coffeeConfetti) window.coffeeConfetti();
          const b = $("#boom");
          $("#boomcup").style.width = 'min(420px, 70vw)';
          $("#boomcup").innerHTML = $("#cup")
            .outerHTML.replace(/id="(\w+)"/g, (m, a) => 'id="' + a + '2"')
            .replace(/url\(#(\w+)\)/g, (m, a) => "url(#" + a + "2)");
          b.className = "boom on in";
          typeText($("#boomt"), sel === 11 ? "11 / 10" : "10 / 10", 70);
          setTimeout(
            () =>
              typeText(
                $("#boomm"),
                sel === 11
                  ? "Coffe pakki sir g"
                  : "Coffe pakki sir g",
                28,
              ),
            1000,
          );
          rain(70);
        } else {
          $("#boomcup").innerHTML = '<img src="./assets/rating-cat.png" alt="A surprised cat asks: Are you sure?" style="display:block;width:min(440px,75vw);max-height:55vh;object-fit:contain;border-radius:20px" />';
          $("#boomcup").style.width = 'auto';
          $("#boom").className = 'boom on';
          typeText($("#boomt"), sel + ' / 10 — Are you sure?');
          typeText($("#boomm"), 'Close to keep your rating, or use Reset to try again.');
          typeText($("#bl"), 'Thank you! Your rating: ' + sel + ' / 10.');
        }
      };
      $("#rrst").onclick = () => {
        if (window.stopCoffeeConfetti) window.stopCoffeeConfetti();
        if (ctimer) {
          clearInterval(ctimer);
          ctimer = null;
        }
        done = 0;
        sel = 0;
        paint(0, "on");
        paint(0, "pv");
        $("#board").classList.remove("on");
      };
      $("#boomx").onclick = () => {
        if (window.stopCoffeeConfetti) window.stopCoffeeConfetti();
        $("#boom").className = "boom";
        $$("#boom .bean").forEach((e) => e.remove());
      };
    }
  });
})();
