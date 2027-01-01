// All four prints share the postcard's 1200 × 800 coordinate system.
// The artwork is clipped above the writing strip and rendered at export resolution.
export const paper = '#fff9e7';
export const ink = '#261d4c';
export const papers = ['day', 'dusk', 'night', 'aurora'];

export function paintScene(ctx, choice) {
  function path(d, fill, stroke = ink, weight = 6) {
    const shape = new Path2D(d);
    if (fill) { ctx.fillStyle = fill; ctx.fill(shape); }
    if (stroke) { ctx.lineWidth = weight; ctx.strokeStyle = stroke; ctx.stroke(shape); }
  }
  function disk(x, y, radius, fill, stroke, weight = 6) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.lineWidth = weight; ctx.strokeStyle = stroke; ctx.stroke(); }
  }
  function at(x, y, scale, draw) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    draw();
    ctx.restore();
  }
  function diamond(x, y, r, fill = paper) {
    at(x, y, r, () => path('M0-1.2Q.13-.1 1 0Q.13.08 0 1.2Q-.12.09-1 0Q-.12-.08 0-1.2Z', fill, null));
  }
  function cloud(x, y, scale, fill) {
    at(x, y, scale, () => {
      path('M0 0Q11-37 61-25Q77-70 123-60C139-125 248-150 268-52Q310-89 342-29Q400-43 412 0Z', fill);
      path('M68 18H244M265 18H312', null, fill, 8);
    });
  }
  function printDots(x, y, rows, color) {
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < rows - j; i++) disk(x + 16 * i, y + 16 * j, (rows - i - j) * .3 + 1.3, color);
    }
  }
  function sky(color) {
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 1200, 680);
    printDots(28, 26, 17, '#fcfcff56');
    printDots(882, 38, 19, '#fcfcff44');
  }
  function sun(x, y, radius, color, ray) {
    at(x, y, 1, () => {
      for (let i = 0; i < 24; i++) {
        path('M0 0 97 900-97 900Z', ray, null);
        ctx.rotate(Math.PI / 12);
      }
      disk(0, 0, radius, color, paper, 10);
    });
  }
  function stars() {
    for (let i = 0; i < 66; i++) {
      const x = 38 + (i * 97 + i * i) % 1132;
      const y = 36 + (i * 181 + i * i * 19) % 410;
      if (i % 6 === 0) diamond(x, y, i % 5 + 9, '#fff289');
      else disk(x, y, 2 + i % 3, paper);
    }
  }

  function seaside() {
    sky('#23c6fb');
    sun(730, 270, 113, '#ffe445', '#c3fbff44');
    cloud(-93, 313, 1.27, paper);
    cloud(782, 395, 1.21, paper);
    cloud(432, 287, .55, paper);
    path('M0 430Q119 291 260 404Q415 310 544 434L930 403Q1099 347 1200 414V570H0Z', '#26af9d');
    path('M0 448H1200V698H0Z', '#086ed4');
    path('M0 454H1200M503 493H820M708 521H954M55 499H121M398 528H480', null, '#6ce9fd', 12);
    path('M661 186Q677 176 695 192Q718 169 730 177M737 202Q748 196 757 205Q770 191 785 195', null, ink, 7);
    // The little regatta.
    for (const [x, y, s, shade] of [[82, 505, .76, '#ff9354'], [620, 527, 1.26, '#ff5750'], [1084, 485, .89, '#ffe02e']]) {
      at(x, y, s, () => {
        path('M-91-39H103L66 0H-56Z', shade);
        path('M-14-44V-189M-12-181-75-156-12-146ZM-7-164Q39-146 83-55H-7Z', paper);
        path('M-25-138V-54H-81Z', '#ffca40');
        path('M-4-131Q30-120 67-88H42L-4-106Z', shade, null);
        path('M-39-21H44', null, paper, 6);
      });
    }
    path('M0 562Q81 528 141 571T320 565Q415 493 531 545T715 553Q830 506 906 566T1080 573Q1140 522 1200 548V696H0Z', '#11c8cd');
    path('M0 610Q54 551 133 597T265 603Q305 615 393 584Q505 539 618 612T810 610Q907 545 993 602T1210 591V705H0Z', '#4ff3d3');
    path('M41 617Q83 599 141 637M526 600Q566 598 629 644M809 636Q888 591 934 607M1071 634Q1107 636 1147 613', null, paper, 12);
    for (const [x, y] of [[451, 509], [760, 560], [382, 608], [911, 452], [244, 252]]) diamond(x, y, 23);
  }

  function lastTrain() {
    sky('#ff7d79');
    sun(795, 366, 175, '#ffdd46', '#ffc38960');
    cloud(890, 381, .82, '#ffe6bf');
    cloud(-66, 280, .94, '#fff0c4');
    path('M442 223Q470 212 491 233Q513 198 543 207M570 251Q588 240 608 253Q620 230 639 235', null, ink, 7);
    // A silhouetted skyline with a scattering of lit windows.
    for (let i = 0; i < 18; i++) {
      const x = 70 * i, y = 328 + i * 127 % 116;
      path('M' + x + ' 570V' + y + 'h83V570Z', i % 2 ? '#ac5796' : '#844797', '#572f78', 4);
      for (let j = 0; j < 4; j++) {
        ctx.fillStyle = (i + j) % 4 ? '#ffbb7d' : '#663180';
        ctx.fillRect(x + 14 + j % 2 * 26, y + 20 + Math.floor(j / 2) * 26, 15, 13);
      }
    }
    path('M-20 192Q621 385 1228 195M-3 118Q660 313 1230 136M134 100V518M1060 112V530', null, ink, 8);
    path('M0 551H1200V570H0ZM66 554H112V694H66ZM690 556H726V689H690ZM1120 547H1152V700H1120Z', '#492c72');
    path('M400 389 439 333 479 386M503 389 439 333H471', null, ink, 8);
    for (let i = 0; i < 3; i++) {
      at(108 + i * 328, 384, 1, () => {
        disk(57, 147, 24, ink);
        disk(269, 147, 24, ink);
        path('M0 140V22Q0 0 23 0H284Q310 0 320 56L317 138Z', '#fff0bd');
        path('M0 102H318V136H0Z', '#f14945');
        for (const x of [19, 86, 153, 224]) {
          path('M' + x + ' 24h48v57h-48Z', '#5269bc', ink, 4);
          path('M' + (x + 5) + ' 57l23-29h14l-37 45Z', '#95e7ff', null);
        }
        disk(300, 92, 11, '#fff785', ink, 4);
      });
    }
    path('M0 534Q78 557 122 596Q213 576 236 652Q310 575 389 640Q478 592 569 651Q779 577 883 625Q962 533 1071 579Q1119 516 1214 494V688H0Z', '#512b70');
    path('M0 587Q66 576 129 648M456 662Q499 631 553 657M957 648Q1017 609 1083 646Q1107 570 1211 562', null, '#a44cb3', 15);
  }

  function carnival() {
    sky('#383796');
    path('M-60 368Q256 397 551 186Q883-10 1201 36Q906 77 662 256Q303 503-60 552Z', '#6f52c5', null);
    stars();
    path('M629 61C445 108 504 324 686 245C587 242 555 124 629 61Z', '#ffe672');
    cloud(-120, 447, 1.47, '#c9a1ff');
    cloud(842, 449, 1.24, '#deafff');
    path('M0 510Q140 454 286 567Q524 428 702 538Q907 444 1196 503V680H0Z', '#282771');
    // Cut-paper gondolas hang upright as the wheel turns.
    at(827, 413, 1, () => {
      disk(0, 0, 170, '#6241ae', ink, 22);
      disk(0, 0, 170, null, '#ff9e64', 10);
      disk(0, 0, 146, null, '#ffbf5c', 7);
      for (let i = 0; i < 12; i++) {
        const a = Math.PI * i / 6;
        const x = Math.sin(a) * 170, y = Math.cos(a) * 170;
        path('M0 0L' + x + ' ' + y, null, '#ffdb89', 6);
        at(x, y, 1, () => {
          disk(0, 0, 8, paper);
          path('M0 0V12M-24 26Q-21 10 0 10Q18 10 24 26V49Q0 65-24 49Z', ['#ff5a86', '#38ccb6', '#ffaa35'][i % 3], ink, 4);
          path('M-16 25H16V38H-16Z', '#fff597', null);
        });
      }
      path('M-9-5-93 213H-70L0 59 74 213H98L9-5Z', '#ff8c4c');
      disk(0, 0, 35, '#ff6371', ink);
      diamond(0, 0, 22, '#ffe74b');
    });
    path('M0 615Q98 491 226 558Q362 529 480 611Q565 547 714 607Q868 542 982 594Q1124 513 1210 578V698H0Z', '#201940');
    for (let i = 0; i < 26; i++) {
      const x = 24 + 47 * i, y = 534 + Math.sin(i * .68) * 28;
      if (!i) ctx.beginPath();
      ctx.lineTo(x, y);
    }
    ctx.strokeStyle = ink;
    ctx.lineWidth = 5;
    ctx.stroke();
    for (let i = 0; i < 26; i++) {
      disk(24 + 47 * i, 544 + Math.sin(i * .68) * 28, 10, [paper, '#ff708d', '#7affee', '#ffe441'][i % 4], ink, 3);
    }
    for (const [x, y] of [[430, 300], [297, 246], [539, 412], [1071, 337]]) diamond(x, y, 22);
  }

  function northernLights() {
    sky('#15367a');
    // Irregular ribbons with fine printed vertical light streaks.
    const band = (y, fill, width) => {
      path('M-36 ' + y + 'q148 170 394 17t402-3t480-60', null, fill, width);
    };
    band(202, '#5853cc', 225);
    band(232, '#26afc7', 150);
    band(257, '#40f5cd', 93);
    band(293, '#abffd5', 18);
    band(121, '#bd73ff', 37);
    for (let i = 0; i < 111; i++) {
      const x = 25 + i * 10.5, y = 210 + Math.sin(i / 6) * 78;
      path('M' + x + ' ' + y + 'l-23 ' + (46 + i * 71 % 139), null, '#bdffef29', 6);
    }
    stars();
    path('M0 444 166 301 275 390 413 266 516 393 697 231 925 400 1060 258 1204 399V672H0Z', '#7485e2');
    path('M166 301 97 401 178 364 181 387 208 341ZM413 266 317 402 431 345 469 367ZM697 231 549 408 652 369 674 396 719 308 828 352ZM1060 258 976 384 1059 343 1118 365Z', '#ddf6ff', null);
    path('M0 456Q166 383 307 501T517 454Q628 364 874 454Q1048 378 1214 484V680H0Z', '#5078b4');
    path('M0 521Q245 426 458 539Q618 431 816 514Q967 581 1216 427V714H0Z', '#cceaff');
    at(652, 391, .95, () => {
      path('M0 33 125-74 243 28V152H0Z', '#b5635d');
      path('M-26 41 124-97 267 38 244 55 124-44-7 66Z', paper);
      path('M22 86H224M22 112H224M22 61H224', null, '#75395a', 8);
      path('M97 153V46H157V153M29 65H75V110H29ZM178 65H221V110H178Z', '#ffe65e');
      disk(126, 12, 15, '#ffec92', ink, 4);
    });
    for (const [x, y, s] of [[45, 542, .85], [116, 551, 1.02], [578, 521, .66], [1007, 554, 1.01], [1104, 589, 1.37]]) {
      at(x, y, s, () => {
        path('M0 0V33', null, ink, 13);
        path('M-80 0-36-66-54-64-16-133-38-119 0-211 45-119 25-128 64-55 39-61 85-2Z', '#185578');
        path('M-33-127 1-214 39-132 0-161Z', paper);
      });
    }
    path('M0 592Q151 502 433 600Q720 511 1013 581L1201 553V699H0Z', paper);
    path('M268 646Q435 615 580 651M820 616Q906 577 1073 624', null, '#88cbe9', 14);
    diamond(865, 132, 34);
  }

  ctx.save();
  ctx.lineJoin = ctx.lineCap = 'round';
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, 1200, 800);
  ctx.save();
  ctx.beginPath();
  ctx.rect(26, 26, 1148, 645);
  ctx.clip();
  const print = { day: seaside, dusk: lastTrain, night: carnival, aurora: northernLights };
  (print[choice] || seaside)();
  ctx.restore();
  ctx.strokeStyle = ink;
  ctx.lineWidth = 7;
  ctx.strokeRect(26, 26, 1148, 645);
  at(65, 164, 1, () => {
    ctx.rotate(-.09);
    ctx.font = '108px "Lilita One", sans-serif';
    ctx.lineWidth = 15;
    ctx.strokeText('Snowelle', 2, 6);
    ctx.fillStyle = ink;
    ctx.fillText('Snowelle', 2, 6);
    ctx.strokeStyle = paper;
    ctx.lineWidth = 5;
    ctx.strokeText('Snowelle', 0, 0);
    ctx.fillStyle = paper;
    ctx.fillText('Snowelle', 0, 0);
  });
  // A perforated postage stamp and cancellation mark.
  at(1069, 134, 1, () => {
    ctx.rotate(.13);
    ctx.fillStyle = paper;
    ctx.fillRect(-72, -83, 144, 166);
    for (let i = -60; i <= 60; i += 20) {
      disk(i, -82, 7, paper); disk(i, 82, 7, paper);
      disk(-72, i, 7, paper); disk(72, i, 7, paper);
    }
    path('M-58-68H58V68H-58Z', choice === 'dusk' ? '#844cc3' : '#ff684c', ink, 4);
    path('M-40-34 42-32 40 22-41 21Z', paper, ink, 4);
    path('M-38-32 1-4 39-31', null, ink, 5);
    path('M0 15C-39-10-12-24 0-10C16-26 32-6 0 15Z', '#ffcb24', ink, 3);
    path('M-34 45H34', null, paper, 6);
    ctx.rotate(-.26);
    ctx.globalAlpha = .78;
    for (const y of [44, 59, 74]) at(-147, y, 1, () => path('M0 0Q22-10 44 0T88 0T132 0', null, ink, 5));
  });
  ctx.fillStyle = ink;
  ctx.font = '600 22px Fredoka, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('snowelleportfolio.github.io', 1168, 742);
  ctx.restore();
}
