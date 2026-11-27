---
name: Home
meta_title: WibbleJelly Games – Hands on games and activities for all ages
permalink: /
redirect_from: /wordpress/
eleventyNavigation:
  key: Home
  order: 1
blocks:
  - type: image-background
    image: hardware-hero.jpg
    image_alt: Close-up of magenta arcade buttons and machined aluminium knobs on a games machine
    tint: true
    class: home-banner
    badge: Hands-on games · Built in Yorkshire
    content: |
      # WibbleJelly Games

      We design and build games for the activities hire trade. They are compact, quick to set up and economical to run.
    buttons:
      - text: See the games
        href: /games-sales/
        variant: primary
        size: lg
  - type: image-cards
    intro_content: "## Featured from the workshop"
    items:
      - image: hardware-panel.jpg
        name: Games Sales
        description: Browse the full range of games we build in Yorkshire for the activities hire trade.
        link: /games-sales/
      - image: StopTheClock.png
        name: Stop The Clock
        description: Start the timer with the red button. Can you hit it again at exactly 10 seconds?
        link: /stop-the-clock/
      - image: Frustration2_resizeimage.png
        name: Frustration
        description: Guide a ball along a rocking beam without letting it fall.
        link: /frustration/
  - type: snippet
    reference: games-catalogue
---
