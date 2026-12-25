const russischeRunden = new Intl.PluralRules("ru");

const workoutGeneratorTexte = {
    de: {
        equipment: {
            hanteln: "Kurzhanteln",
            band: "Miniband",
            kettlebell: "Kettlebell",
            stuhl: "stabiler Stuhl",
            kabel: "Kabelzug",
            rad: "Ergometer",
        },
        arten: {
            flexibility: {
                name: "Flexibility",
                takt: "Bewege oder dehne dich 60 Sek. in einem angenehmen Bereich. Bei einseitigen Übungen je 30 Sek. pro Seite. Die nächsten 60 Sek. sind für Pause und Wechsel.",
            },
            metcon: {
                name: "Metabolic Conditioning",
                takt: "Bewege dich je Station 35 Sek. in einem Tempo, bei dem du noch sprechen kannst. Danach 25 Sek. locker gehen oder pausieren.",
            },
            pump: {
                name: "Pump",
                takt: "Mach je Station 8–12 kontrollierte Wiederholungen in bis zu 40 Sek. Teile einseitige Sätze auf beide Seiten auf. Pausiere für den Rest der 2 Minuten.",
            },
        },
        minuten: "Min.",
        aufwaermen: "Aufwärmen",
        hauptteil: "Hauptteil",
        ausklang: "Ausklang",
        koerpergewicht: "Körpergewicht",
        mitSchulter: "mit Schulterübungen",
        ohneSchulter: "ohne gezielte Schulterbelastung",
        runden: (zahl) => zahl + (zahl === 1 ? " Runde" : " Runden") + " in der angegebenen Reihenfolge.",
        extraStationen: (zahl) => zahl === 1
            ? "Danach die erste Station noch einmal."
            : "Danach die ersten " + zahl + " Stationen noch einmal.",
        extraPause: (minuten) => "Zum Abschluss des Hauptteils " + minuten + " Min. extra Pause.",
        fotos: "Fotos ansehen",
        anleitung: "Anleitung ansehen",
        neuerTab: "öffnet in einem neuen Tab",
    },
    en: {
        equipment: {
            hanteln: "dumbbells",
            band: "mini band",
            kettlebell: "kettlebell",
            stuhl: "sturdy chair",
            kabel: "cable machine",
            rad: "exercise bike",
        },
        arten: {
            flexibility: {
                name: "Flexibility",
                takt: "Move or stretch for 60 sec within a comfortable range. For one-sided exercises, spend 30 sec on each side. Use the next 60 sec to rest and change stations.",
            },
            metcon: {
                name: "Metabolic Conditioning",
                takt: "At each station, move for 35 sec at a pace that still lets you talk. Then walk gently or rest for 25 sec.",
            },
            pump: {
                name: "Pump",
                takt: "Do 8–12 controlled reps per station in up to 40 sec. For one-sided exercises, split the reps between both sides. Rest for the remainder of the 2 minutes.",
            },
        },
        minuten: "min",
        aufwaermen: "Warm-up",
        hauptteil: "Main workout",
        ausklang: "Cool-down",
        koerpergewicht: "bodyweight",
        mitSchulter: "with shoulder exercises",
        ohneSchulter: "no targeted shoulder work",
        runden: (zahl) => "Do " + zahl + (zahl === 1 ? " round" : " rounds") + " in the order shown.",
        extraStationen: (zahl) => zahl === 1
            ? "Then repeat the first station."
            : "Then repeat the first " + zahl + " stations.",
        extraPause: (minuten) => "Take an extra " + minuten + " min of rest at the end of the main workout.",
        fotos: "View photos (German)",
        anleitung: "View instructions (German)",
        neuerTab: "opens in a new tab",
    },
    ru: {
        equipment: {
            hanteln: "гантели",
            band: "мини-лента",
            kettlebell: "гиря",
            stuhl: "устойчивый стул",
            kabel: "блочный тренажёр",
            rad: "велотренажёр",
        },
        arten: {
            flexibility: {
                name: "Гибкость",
                takt: "Двигайся или растягивайся 60 сек. в комфортной амплитуде. В односторонних упражнениях уделяй по 30 сек. каждой стороне. Следующие 60 сек. отведи на отдых и переход.",
            },
            metcon: {
                name: "Тренировка выносливости",
                takt: "На каждой станции двигайся 35 сек. в темпе, при котором ещё можешь говорить. Затем 25 сек. спокойно походи или отдохни.",
            },
            pump: {
                name: "Памп",
                takt: "На каждой станции сделай 8–12 контролируемых повторений за время до 40 сек. В односторонних упражнениях раздели повторения между обеими сторонами. Отдыхай до конца двух минут.",
            },
        },
        minuten: "мин.",
        aufwaermen: "Разминка",
        hauptteil: "Основная часть",
        ausklang: "Заминка",
        koerpergewicht: "собственный вес",
        mitSchulter: "с упражнениями для плеч",
        ohneSchulter: "без целевой нагрузки на плечи",
        runden: (zahl) => {
            const formen = { one: "круг", few: "круга", many: "кругов", other: "круга" };
            return "Выполни " + zahl + " " + formen[russischeRunden.select(zahl)] + " в указанном порядке.";
        },
        extraStationen: (zahl) => zahl === 1
            ? "Затем повтори первую станцию."
            : "Затем повтори первые " + zahl + " станции.",
        extraPause: (minuten) => "В конце основной части отдохни ещё " + minuten + " мин.",
        fotos: "Посмотреть фото (на немецком)",
        anleitung: "Посмотреть инструкцию (на немецком)",
        neuerTab: "откроется в новой вкладке",
    },
};

// Je Workout-Art, weil dieselbe Übung unterschiedliche Hinweise haben kann.
const uebungsTexte = {
    en: {
        flexibility: new Map([
            ["90/90-Hüftwechsel", { name: "90/90 hip switches", hinweis: "Sit upright and slowly lower your knees from one side to the other." }],
            ["Hüftbeuger-Dehnung im Halbkniestand", { name: "Half-kneeling hip flexor stretch", hinweis: "Bring your pelvis upright and relax your arms." }],
            ["Beinrückseite im Sitzen dehnen", { name: "Seated hamstring stretch", hinweis: "Extend one leg and lean slightly forward from your hips." }],
            ["Wadendehnung im Schrittstand", { name: "Calf stretch in a split stance", hinweis: "Keep your back heel on the floor and slightly bend your front knee." }],
            ["Seitliche Gewichtsverlagerung im breiten Stand", { name: "Side-to-side weight shifts in a wide stance", hinweis: "Slowly switch sides, bending one knee at a time." }],
            ["Schmetterlingssitz", { name: "Seated butterfly stretch", hinweis: "Bring the soles of your feet together and let your knees relax downward." }],
            ["Tiefe Hocke", { name: "Deep squat", hinweis: "Go only as deep as you can keep your balance, then rise slowly." }],
            ["Hüftdehnung im Sitzen (Figure Four)", { name: "Seated figure-four stretch", hinweis: "Rest one ankle on the opposite knee and lean slightly forward if needed." }],
            ["Schulterkreise im Stand", { name: "Standing shoulder circles", hinweis: "Slowly circle your shoulders and keep your arms relaxed." }],
            ["Brustwirbelsäulen-Rotation in Seitenlage", { name: "Side-lying upper-back rotation", hinweis: "Slowly reach your top arm across to the other side and bring it back." }],
        ]),
        metcon: new Map([
            ["Zügig auf der Stelle marschieren", { name: "Brisk marching in place", hinweis: "Lift your feet at a steady rhythm." }],
            ["Seitliche Schritte", { name: "Side steps", hinweis: "Alternate two steps to the left and two to the right." }],
            ["Kniebeuge mit Wadenheben", { name: "Squat with calf raise", hinweis: "Rise from the squat, then briefly lift your heels." }],
            ["Rückwärts-Taps", { name: "Reverse toe taps", hinweis: "Tap the floor behind you with one foot, then switch sides." }],
            ["Vorwärts- und Rückwärtsschritte", { name: "Forward and backward steps", hinweis: "Take two small steps forward and two back." }],
            ["Seitliche Schritte mit Miniband", { name: "Lateral steps with a mini band", hinweis: "Place the band above your knees and keep your steps small." }],
            ["Aufstehen und Hinsetzen", { name: "Sit-to-stand", hinweis: "Stand up smoothly and sit back down with control." }],
            ["Radfahren im Wechseltempo", { name: "Cycling at alternating speeds", hinweis: "Pedal briskly and set the resistance so you can keep the pace controlled." }],
            ["Step Jacks mit Armheben", { name: "Step jacks with arm raises", hinweis: "Step one foot to the side and raise your arms with control." }],
            ["Kettlebell-Kreuzheben", { name: "Kettlebell deadlift", hinweis: "Use a light weight and keep a steady rhythm." }],
        ]),
        pump: new Map([
            ["Kniebeugen", { name: "Squats", hinweis: "Go as deep as you can control the movement." }],
            ["Glute Bridge", { name: "Glute bridge", hinweis: "Lie on your back, relax your arms and lift your hips with control." }],
            ["Wadenheben im Stand", { name: "Standing calf raises", hinweis: "Slowly raise your heels, then lower them with control." }],
            ["Rückwärts-Ausfallschritte", { name: "Reverse lunges", hinweis: "Step back with one leg at a time, alternating sides." }],
            ["Hüftbeuge im Stand", { name: "Standing hip hinge", hinweis: "With slightly bent knees, push your hips back and then stand upright." }],
            ["Seitliche Schritte mit Miniband", { name: "Lateral steps with a mini band", hinweis: "Place the band just above your knees and keep tension on it in both directions." }],
            ["Aufstehen und Hinsetzen", { name: "Sit-to-stand", hinweis: "Use a sturdy chair and slowly lower yourself onto it." }],
            ["Liegestütz an der Wand", { name: "Wall push-ups", hinweis: "Move slowly and stand a comfortable distance from the wall." }],
            ["Kurzhantel-Rudern", { name: "Dumbbell rows", hinweis: "Pull your elbows back with control." }],
            ["Kurzhantel-Seitheben", { name: "Dumbbell lateral raises", hinweis: "Use light weights and lift your arms out to the sides with control." }],
            ["Goblet Squat", { name: "Goblet squat", hinweis: "Keep the kettlebell close to your body and move with control." }],
            ["Rudern am Kabelzug", { name: "Cable rows", hinweis: "Pull your elbows back, then let the weight return slowly." }],
        ]),
    },
    ru: {
        flexibility: new Map([
            ["90/90-Hüftwechsel", { name: "Смена положения бёдер 90/90", hinweis: "Сядь прямо и медленно опускай колени то в одну, то в другую сторону." }],
            ["Hüftbeuger-Dehnung im Halbkniestand", { name: "Растяжка сгибателей бедра с опорой на одно колено", hinweis: "Выпрями таз и расслабь руки." }],
            ["Beinrückseite im Sitzen dehnen", { name: "Растяжка задней поверхности бедра сидя", hinweis: "Выпрями одну ногу и слегка наклонись вперёд от тазобедренных суставов." }],
            ["Wadendehnung im Schrittstand", { name: "Растяжка икроножных мышц в положении шага", hinweis: "Оставь пятку задней ноги на полу и слегка согни переднее колено." }],
            ["Seitliche Gewichtsverlagerung im breiten Stand", { name: "Перенос веса из стороны в сторону в широкой стойке", hinweis: "Медленно меняй стороны, поочерёдно сгибая одно колено." }],
            ["Schmetterlingssitz", { name: "Растяжка «бабочка» сидя", hinweis: "Соедини подошвы стоп и дай коленям свободно опуститься." }],
            ["Tiefe Hocke", { name: "Глубокий присед", hinweis: "Опускайся до тех пор, пока сохраняешь равновесие, и спокойно поднимись." }],
            ["Hüftdehnung im Sitzen (Figure Four)", { name: "Растяжка бёдер «четвёрка» сидя", hinweis: "Положи лодыжку на колено другой ноги и при необходимости слегка наклонись вперёд." }],
            ["Schulterkreise im Stand", { name: "Круги плечами стоя", hinweis: "Медленно вращай плечами, сохраняя руки расслабленными." }],
            ["Brustwirbelsäulen-Rotation in Seitenlage", { name: "Поворот грудного отдела лёжа на боку", hinweis: "Медленно отведи верхнюю руку в противоположную сторону и верни её обратно." }],
        ]),
        metcon: new Map([
            ["Zügig auf der Stelle marschieren", { name: "Быстрая ходьба на месте", hinweis: "Поднимай стопы в ровном ритме." }],
            ["Seitliche Schritte", { name: "Шаги в стороны", hinweis: "Делай по два шага влево и вправо по очереди." }],
            ["Kniebeuge mit Wadenheben", { name: "Присед с подъёмом на носки", hinweis: "Поднимись из приседа, затем ненадолго оторви пятки от пола." }],
            ["Rückwärts-Taps", { name: "Касания носком сзади", hinweis: "Коснись пола носком позади себя и поменяй ногу." }],
            ["Vorwärts- und Rückwärtsschritte", { name: "Шаги вперёд и назад", hinweis: "Сделай два небольших шага вперёд и два назад." }],
            ["Seitliche Schritte mit Miniband", { name: "Шаги в стороны с мини-лентой", hinweis: "Размести ленту над коленями и делай небольшие шаги." }],
            ["Aufstehen und Hinsetzen", { name: "Вставание со стула", hinweis: "Плавно встань и снова сядь, контролируя движение." }],
            ["Radfahren im Wechseltempo", { name: "Езда на велотренажёре со сменой темпа", hinweis: "Крути педали энергично и настрой сопротивление так, чтобы сохранять контроль над темпом." }],
            ["Step Jacks mit Armheben", { name: "Шаги в стороны с подъёмом рук", hinweis: "Шагни одной ногой в сторону, плавно поднимая руки." }],
            ["Kettlebell-Kreuzheben", { name: "Становая тяга с гирей", hinweis: "Выбери лёгкую гирю и работай в ровном ритме." }],
        ]),
        pump: new Map([
            ["Kniebeugen", { name: "Приседания", hinweis: "Опускайся настолько глубоко, насколько можешь контролировать движение." }],
            ["Glute Bridge", { name: "Ягодичный мостик", hinweis: "Ляг на спину, расслабь руки и плавно подними таз." }],
            ["Wadenheben im Stand", { name: "Подъёмы на носки стоя", hinweis: "Медленно подними пятки и плавно опусти их." }],
            ["Rückwärts-Ausfallschritte", { name: "Выпады назад", hinweis: "Делай шаг назад, чередуя ноги." }],
            ["Hüftbeuge im Stand", { name: "Наклон от тазобедренных суставов стоя", hinweis: "Слегка согни колени, отведи таз назад и снова выпрямись." }],
            ["Seitliche Schritte mit Miniband", { name: "Шаги в стороны с мини-лентой", hinweis: "Размести ленту чуть выше коленей и сохраняй натяжение при шагах в обе стороны." }],
            ["Aufstehen und Hinsetzen", { name: "Вставание со стула", hinweis: "Используй устойчивый стул и медленно опускайся на сиденье." }],
            ["Liegestütz an der Wand", { name: "Отжимания от стены", hinweis: "Двигайся медленно и выбери удобное расстояние до стены." }],
            ["Kurzhantel-Rudern", { name: "Тяга гантелей", hinweis: "Плавно отводи локти назад." }],
            ["Kurzhantel-Seitheben", { name: "Подъёмы гантелей в стороны", hinweis: "Возьми лёгкие гантели и плавно поднимай руки в стороны." }],
            ["Goblet Squat", { name: "Присед с гирей у груди", hinweis: "Держи гирю близко к телу и контролируй движение." }],
            ["Rudern am Kabelzug", { name: "Тяга на блочном тренажёре", hinweis: "Отведи локти назад, затем медленно верни вес в исходное положение." }],
        ]),
    },
};
