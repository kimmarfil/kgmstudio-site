// Guide content shared by index.html (titles, chapter list) and guide.html (full text).
// Sample content written by KGM Studio for the demo. General Ontario/GTA information,
// checked December 2026. Not legal, tax, mortgage or financial advice.
window.GUIDES = {
  sell: {
    title: "The GTA Seller's Guide",
    short: "Seller's Guide",
    intro: "Selling a home is part money, part timing and part logistics. This guide walks through each part in the order you will meet it, from your first price conversation to handing over the keys.",
    chapters: [
      {
        t: 'Know what your home is worth',
        p: [
          "Your price should come from recent sales of homes like yours, close by, in the last few months. Online estimates and what a neighbour asked are a starting point at best: they can't see your renovated kitchen or the busy road behind you.",
          "Your agent prepares a comparative market analysis (CMA): the homes that sold, the ones that didn't, and how long each took. Ask to see it, and ask why each home was chosen.",
        ],
        list: {
          h: 'Questions to ask about your price',
          items: [
            'Which three recent sales are most like my home, and why?',
            'Which homes near me are on the market now, and how long have they been listed?',
            'Should we price at market value and take offers anytime, or set an offer date?',
          ],
        },
      },
      {
        t: 'Plan your timing and your next move',
        p: [
          "Spring is usually the busiest season in the GTA, with the most buyers and the most competition. Quieter months can work in your favour when fewer homes like yours are for sale.",
          "Decide early whether you will buy first or sell first. Buying first means you know where you are going; selling first means you know exactly what you have to spend. If the dates overlap, ask your lender about bridge financing.",
          "If you have a mortgage, call your lender before you list and ask about any prepayment penalty, or whether you can move (port) the mortgage to your next home.",
        ],
      },
      {
        t: 'Five fixes that pay off before you list',
        p: [
          "Buyers notice the small things first. These fixes cost little and change how your home photographs and feels in person.",
        ],
        list: {
          h: 'Worth doing',
          ordered: true,
          items: [
            'Declutter and pack away about a third of what is on display.',
            'Paint marked or bold walls a light, neutral colour.',
            'Replace burnt-out bulbs and use the same warm white throughout.',
            'Fix the small things: dripping taps, loose handles, sticky doors, cracked caulking.',
            'Deep clean, including windows, and tidy the front entrance and garden.',
          ],
        },
        after: "What to usually skip: a full kitchen or bathroom renovation right before selling. Buyers often want to choose those finishes themselves, and you may not get the cost back. A pre-listing home inspection is optional, but it can surface problems you would rather fix (or disclose) before a buyer finds them.",
      },
      {
        t: 'Photos, staging and showings',
        p: [
          "Most buyers see your home online first, and the photos decide who books a showing. Professional photos, a floor plan and a video or 3D tour give buyers a reason to visit.",
          "Staging does not have to mean renting furniture. Often it is editing what you have: fewer pieces, clear surfaces and rooms with an obvious purpose.",
          "For showings, keep the home ready on short notice, leave during visits, and put away valuables, mail and medication.",
        ],
      },
      {
        t: 'How offers work',
        p: [
          "In the GTA, many sellers set an offer date and review all offers at once. Others take offers anytime. Your agent will suggest one based on your home and the market that week.",
          "An offer can be conditional (on financing, an inspection or, for condos, a review of the status certificate) or firm, with no conditions. A slightly lower firm offer can be stronger than a higher one with conditions.",
          "The buyer's deposit is held in trust, usually by your listing brokerage, until closing.",
          "Under Ontario's Trust in Real Estate Services Act (TRESA), every buyer who makes a written offer is told how many competing written offers there are. The terms of those offers are only shared if you, the seller, give written direction to do so.",
        ],
      },
      {
        t: 'From a firm deal to closing day',
        p: [
          "Once conditions are removed, the deal is firm. Your real estate lawyer takes over the paperwork: paying off your mortgage, adjusting property tax and utilities, and receiving the sale money. Closing is often 30 to 90 days after the deal is firm, and you agree on the date in the offer.",
          "If the home was your principal residence, the gain is usually not taxed, but you still report the sale on your tax return. Ask your accountant how this applies to you.",
        ],
        table: {
          h: 'Common selling costs',
          rows: [
            ['Real estate commission', 'Set in your listing agreement, and negotiable'],
            ['Legal fees', 'Your lawyer handles the closing'],
            ['Mortgage discharge', 'A small fee, plus any prepayment penalty'],
            ['Moving and storage', 'Book early for spring and month-end dates'],
            ['Pre-sale fixes and staging', 'Optional, see chapter 3'],
          ],
        },
      },
    ],
    close: "Every home and every market week is different. If you would like a price for your home based on this month's sales, I'm happy to prepare one, with no obligation.",
  },

  buy: {
    title: "The GTA Buyer's Guide",
    short: "Buyer's Guide",
    intro: "Buying a home in the GTA moves quickly once you start. This guide covers what to sort out before you fall for a house, so that when you find the right one, you are ready.",
    chapters: [
      {
        t: 'Know your real budget',
        p: [
          "Start with a mortgage pre-approval from a bank or mortgage broker. It tells you how much you can borrow, holds a rate for a period, and shows sellers you are serious.",
          "Lenders also check that you could still afford your payments if rates went up (the stress test), so the amount you qualify for may be lower than you expect. Your budget should include property tax, utilities, insurance and, for condos, the monthly fees.",
        ],
      },
      {
        t: 'Your down payment',
        p: [
          "The minimum down payment in Canada is 5% of the first $500,000 of the price and 10% of the part above that, for homes under $1.5 million. At $1.5 million and up, the minimum is 20%.",
          "With less than 20% down, your mortgage needs default insurance, which is added to the mortgage. First-time buyers with an insured mortgage can choose an amortization of up to 30 years.",
        ],
        list: {
          h: 'Programs for first-time buyers',
          items: [
            'First Home Savings Account (FHSA): save up to $8,000 a year, $40,000 in total, tax-free for a first home.',
            "RRSP Home Buyers' Plan: borrow up to $60,000 from your RRSP and repay it over 15 years.",
            'You can use both for the same home if you qualify for each.',
          ],
        },
      },
      {
        t: 'Closing costs to plan for',
        p: [
          "On top of the down payment, plan for closing costs. Lenders usually want to see about 1.5% of the price set aside for them.",
          "The biggest is land transfer tax. Everyone in Ontario pays the provincial tax, and homes in the City of Toronto pay a municipal land transfer tax on top. First-time buyers can get a refund of up to $4,000 on the Ontario tax and up to $4,475 on the Toronto tax.",
        ],
        table: {
          h: 'Closing costs at a glance',
          rows: [
            ['Ontario land transfer tax', 'Paid on closing, through your lawyer'],
            ['Toronto land transfer tax', 'Only for homes in the City of Toronto'],
            ['Legal fees and title insurance', 'Your lawyer quotes these up front'],
            ['Home inspection', 'Before or as a condition of your offer'],
            ['Adjustments', 'Your share of property tax the seller already paid'],
            ['Moving, insurance and utilities', 'Home insurance is needed before closing'],
          ],
        },
      },
      {
        t: 'Finding the right home',
        p: [
          "Write down your must-haves and your nice-to-haves before you start, and keep them in that order. Visit at different times of day, try the commute, and walk the street.",
          "For a condo, ask for the status certificate, which shows the building's finances, its reserve fund and any special assessments. Read it with your lawyer before your offer is firm.",
          "Buying a new pre-construction condo from a builder comes with a 10-day cooling-off period under Ontario's Condominium Act. A resale home does not have one.",
        ],
      },
      {
        t: 'Making an offer',
        p: [
          "Many GTA sellers set an offer date and review every offer that night. Decide on your highest price before the evening, not during it.",
          "Common conditions are financing, a home inspection and, for condos, a status certificate review. In a busy market, some buyers do their inspection before the offer date so they can offer without conditions. Talk this through with your agent and lawyer first.",
          "Your deposit is often due within 24 hours of your offer being accepted, so have it ready. Under Ontario's TRESA rules, you will be told how many other written offers there are.",
          "Once an offer on a resale home is firm, there is no cooling-off period. Make sure you are comfortable before you sign.",
        ],
      },
      {
        t: 'Getting to closing day',
        p: [
          "Between a firm deal and closing, your lawyer checks the title, arranges title insurance and pays the land transfer tax. Your lender finalizes the mortgage, and you arrange home insurance.",
          "On closing day, the money moves through the lawyers, the deed is registered and you get your keys. Book movers and set up utilities ahead of time.",
        ],
        list: {
          h: 'Before closing day',
          items: [
            'Send your lender anything still outstanding.',
            'Arrange home insurance and send proof to your lawyer.',
            'Book movers and set up hydro, water, gas and internet.',
            'Have the rest of your down payment and closing costs ready for your lawyer.',
          ],
        },
      },
    ],
    close: "If you would like new listings in your price range sent to you as they come up, or help with any step in this guide, just reply to my text or email.",
  },
};
