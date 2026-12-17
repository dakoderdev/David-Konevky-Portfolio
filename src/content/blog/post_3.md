---
title: "Taking a good idea to its maximum potential - portfolio update"
slug: "portfolio-update"
description: "Giving my portfolio a touch up by pushing its original concept further"
date: 2026-12-16
cover: "/blog/post_3-cover.webp"
cover-alt: "Close-up of the new hero section's top right corner: a white background covered in ASCII characters outlining glossy blobs, with a few dark glitch-like clumps"
---
Hi! It's me again, it's been a while since I've posted on here. And believe me, I have a lot to talk about. Specifically about that new project [CEF-18](https://cef-18.vercel.app/) you might notice at the top of my work list. But that is not the topic of today. The topic I wanna talk about right now is **the new and improved portfolio!**

It feels kind of ironic after doing such a big article about how the last iteration was going to fix all the issues of the last one. It makes you assume I'd leave it as it is. But if you look at my writing deeper, you'll notice it falls in line _perfectly_ with the philosophy I gave for myself the second time around!

> "Do not be afraid to try something else just because you put a lot of time and effort on a specific idea or section"

> "If you feel too trapped by an idea, maybe you should explore something else"

And in the spirit of iteration. I thought that my portfolio could use a touch up! I'd compare this to **cutting up a bonsai.** The pieces were already there, it just needed to become much more neater and consistent.

For that reason, unlike last time, I thought that it was ideal to stick to the previous concept and moodboard. I just wanted to identify my **main gripes** with how it got finalized and give it a lift.

## How did this new version start though?

Good question. It's very simple. A video of this startup called [Raycast](https://www.raycast.com/) popped up on my feed. Completely unrelated, it was just talking about their new widgets feature. But for some reason, I remembered that I actually heard about this company before, and that their website was _REALLY_ neat, so I went and looked for it.

<figure>
  <img src="/blog/post_3/image_1.webp" alt="Raycast's landing page: a dark page with a navigation bar, the headline 'Your shortcut to everything.' and big diagonal red streaks with a grainy, scattered edge">
  <figcaption>Raycast's landing page. Pretty gorgeous if I do say so myself.</figcaption>
</figure>

And I was really astounded. Not that it's that crazy or anything, but I really did like the amount of detail that went into it, and how motion enhanced the experience. There were so many little things, like the aberration, the scatter effect and the mouse interactivity that someone had to tweak. And it reminded me of how cool coding effect playgrounds is. So I used AI to scrape the effect, and play with it myself. Not because I wanted to steal it, but I wanted to dissect how this effect was done, and the scope of what [WebGL](https://www.khronos.org/webgl/) and Canvases could do together. So I toyed around with it for a bit. But I knew I wasn't going to _just_ copy this effect off of the website. So I left it there, still having this idea of the playground in my head.

And a few hours later, I went right back in. But this time, I started working on different effects. I specifically was really keen on doing something "glossy" that played with lighting effects. Since I've been pretty obsessed with frutiger aero and frutiger aero adjacent aesthetics, so it was a given I would work with something like that.

<figure>
  <img src="/blog/post_3/image_2.webp" alt="Blurry still of four dancers in a bright blue room filled with glowing green and white glossy shapes">
  <figcaption>The inspo this time was the juicy saturated glossy landscape of the "Hype Boy" trailer from NewJeans.</figcaption>
</figure>

<figure>
  <img class="max-w-md w-full min-[448px]:mx-auto" src="/blog/post_3/image_3.webp" alt="The Sims 2 University neighborhood selection screen, with a glossy, translucent purple-blue menu panel">
  <figcaption>Aaaand The Sims 2. It also played a big role in the aesthetics.</figcaption>
</figure>

So I did just that. And these were some of the results from that experiment:

<figure>
  <img src="/blog/post_3/image_4.webp" alt="Four glossy green blobs floating over a blue-gray gradient, with the text 'Verdant' in the middle">
  <figcaption>The first experiment: glossy green blobs floating over a soft blue gradient. More reminicent of the more calm colors of the sims 2 menu.</figcaption>
</figure>

<figure>
  <img src="/blog/post_3/image_5.webp" alt="Two large green blobs merging into each other over a sky blue background with a faint cloud, with the text 'Verdant' on top">
  <figcaption>This second one builds upon the first experiment, but gives it even more gloss and shine, with a cloud overlay in the background. btw, ignore the verdant text. It's just a made up company name. It holds no meaning.</figcaption>
</figure>

Both looked really cute. I often like combining aesthetics of the past with technologies of the future. And the blob system was pretty fun to toy with. But at some point I got tired of the greens and blues and tried to see if I could take it a different direction. So I did:

<figure>
  <img src="/blog/post_3/image_6.webp" alt="Glossy white and gray spheres floating over a near-black background, with the text 'Verdant' in the middle">
  <figcaption>The same scene, but in black and white.</figcaption>
</figure>

When I tried this black and white version, immediately I got flashbacks to when I was coding my initial heat map for my portfolio. And that's when the bulb appeared over my head "what if I run this system, on top of the old ascii filter, and possibly use this as the new hero section?". And I immediately got to work. Here's how it looked initially:

<figure>
  <img src="/blog/post_3/image_7.webp" alt="The blob scene rendered entirely with white ASCII characters on a black background, with the text 'Verdant' in the middle">
  <figcaption>The blobs running through the ASCII filter, on a black background.</figcaption>
</figure>

It is pretty cute, it works completely fine on its own, but I did want it to be white, fully because I wanted it to be more reminiscent of the v2 hero section, and to me there was enough black sections on the website already. Here's how that initially looked:

### Initial result

<figure>
  <img src="/blog/post_3/image_8.webp" alt="My portfolio's hero section on a white background, with ASCII characters outlining soft blobs behind my name and the text 'Design Engineer'">
  <figcaption>The first white version of the new hero section.</figcaption>
</figure>

This on its own is a MASSIVE improvement over the original, **most people would've left it there and called it a day.** But once you get me on a roll, I cannot be stopped. So I tried to find a few ways to improve the rest of the page (and there's one more change to the hero section too, but that happens later on, so put a pin on that)

## Trash-bin

What else could I improve after improving the first section? The second section, of course, dummy! There were a few gripes I had with the second section (that I affectionately called the trash bin)

<figure>
  <img src="/blog/post_3/image_9.webp" alt="A white page with small icons made of black dots falling down and piling up at the bottom">
  <figcaption>The old second section, a.k.a. the trash bin.</figcaption>
</figure>

The name came from the way the icons would pile up downwards, like throwing a bunch of crumpled paper down the trash bin. My main issue with it was, that it had this really "mixels" look to it. I liked the look of the dotted icons (made them _myself_ btw), but it reminded me of that snowball in undertale that looked really out of place.

<figure>
  <img class="max-w-xs w-full min-[320px]:mx-auto" src="/blog/post_3/image_10.webp" alt="Screenshot from Undertale: Frisk standing in the snow next to a round white snowball">
  <figcaption>Notice how the ball is off the grid, and the outline is bigger than the other pixels?</figcaption>
</figure>

And to me, this section had that exact same problem, the dots looked disjointed, and made it look inconsistent compared to the ASCII above. So my idea was to incorporate the icons some other way, while sticking to the same ASCII system that the hero section had.

Say hello to trash bin's replacement:

<figure>
  <img src="/blog/post_3/image_11.webp" alt="A big heart drawn with ASCII characters, next to a smaller heart and some blobby clumps of ASCII characters">
  <figcaption>The new section: my icons rebuilt in 3D and rendered through the ASCII filter.</figcaption>
</figure>

My AI, without asking, made these perfect 3d recreations of my original icons, that would transition into the same blobby structures of the hero section, and turn back into the next icon. It was already amazing. But later on, I had the idea to call back to the original icons by putting them falling on the background (albeit without collision).

You'll notice that the "pixels" from the background icons are a wee bit darker than what we saw so far. And it is that way for a specific reason (it wasn't like that initially), it was all thanks to this upcoming improvement:

## The hand

The hand happened initially because I wanted something that could evoke to more traditional ascii art, which usually had a subject and clear outlines. But I used a different tile system to ascii, inspired by an underscores poster I saw once.

<figure>
  <img class="max-w-sm w-full min-[384px]:mx-auto" src="/blog/post_3/image_12.webp" alt="Poster made of colorful squares and circles forming a shape, with the text 'underscores' spelled out in light gray letters at the bottom">
  <figcaption>From <a href="https://www.instagram.com/grafiksium/">@grafiksium</a>, I REALLY liked the look of this one. So props to them for making such an amazing poster. Hopefully I can make stuff as cool as this in the future.</figcaption>
</figure>

And this is how mine turned out initially:

<figure>
  <img class="max-w-sm w-full min-[384px]:mx-auto" src="/blog/post_3/image_13.webp" alt="A pixelated black-and-white hand making a rock-on gesture, built out of squares with a dotted pattern on the palm">
  <figcaption>It looks pretty cute. Also clock the fuckass tilt, it'll be important</figcaption>
</figure>

My main problem with this iteration is that it used a grid system that by now, none of the rest of the elements used. And also the tilt animation felt pretty lackluster. So I wanted to do the same thing, but using _actual_ ascii. And this is how it turned out:

<figure>
  <img class="max-w-sm w-full min-[384px]:mx-auto" src="/blog/post_3/image_14.webp" alt="The same pixelated rock-on hand, now made of black squares filled with white ASCII characters">
  <figcaption>The same hand, now drawn with actual ASCII characters.</figcaption>
</figure>

Immediately, I fell in love with this new version. I love how it looks almost exactly the same, but using the language that already existed in the codebase. But, well, that's not COMPLETELY true. 

You might've clocked that the outlines use **black squares**, with white ascii. That was completely intentional. And to me is the whole reason why this effect worked in the first place. In fact, I liked it so much I wanted to find a way to work it down the other elements. Which is how the background icons got that darker look. And it also directly inspired the element that would come down next.

This time, also, the animation feels _actually_ intentional and not like an after thought, you can see how the hand cycles through a rock and roll gesture, a default point, and a wave. It's pretty charming, and that was honestly the thing that irked me the most about the original, so I'm happy it got overhauled.

## The audio waves

<figure>
  <div class="flex justify-center gap-4">
    <img class="w-1/2 max-w-[215px] bg-black" src="/blog/post_3/image_15.webp" alt="A faint, nearly invisible dark gray gradient on a black background">
    <img class="w-1/2 max-w-[215px] bg-black" src="/blog/post_3/image_16.webp" alt="White ASCII characters of varying density on a black background, forming a wave shape">
  </div>
  <figcaption>The audio waves before (left) and after (right) going through the ASCII filter.</figcaption>
</figure>

Won't spend too much time talking about these, but again, clock how I'm utilizing an animation that once was basically just a low opacity linear gradient expanding and contracting to the beat, and immediately making it part of the language by putting it through this ASCII filter. It makes the effect 10x better. In fact, you might not even be able to see where it is rn because it was SO faint.

## My Work

Alright, now onto the section I was personally the least excited to fix: the work section. My main problem with this one is that by nature of utilizing foreign images, it feels out of place with the aestethics of the rest of the website. So striking a balance between fidelity and cohesion was tough. And I'd say I didn't quite hit it the last time.

<figure>
  <img src="/blog/post_3/image_19.webp" alt="The old work section: the project name and link on top, a big screenshot of the Corralón Artesan website in the middle with tech stack tags on its corner, and a short description below">
  <figcaption>The old work section. It's not bad, but it's pretty meh too. Makes my work almost look boring tbh.</figcaption>
</figure>

Nothing was really WRONG with it, it did its job. But again, **mediocre sometimes can be worse than bad.** At least bad portfolios catch your attention. I didn't want to bore people this time.

I wanted the screenshots to include the same ascii filter as everything else on the page, in some way, shape, or form. So now, when a project scrolls into view, this happens:

<figure>
  <img src="/blog/post_3/image_20.webp" alt="The CEF-18 project row, where the screenshot is made entirely of ASCII characters printed on the white background, next to the project name, link and description">
  <figcaption>First, the screenshot gets "printed" from top to bottom using the same characters as the hero.</figcaption>
</figure>

It stays like that for a moment, and then real screenshot shows up from underneath. And then after it finishes, you can still play with it. If you hover over the image, everything turns back into ASCII, except for a liquid window that follows your cursor and shows the real image underneath.

<figure>
  <img src="/blog/post_3/image_23.webp" alt="The same project row while hovering over the screenshot: most of it has turned back into ASCII characters, except for a large circular area around the cursor that shows the real image">
  <figcaption>Hovering over a project. The blob follows the cursor and everything else goes back to ASCII.</figcaption>
</figure>

I think this was **the correct way** to approach meshing the actual look of the images with the original system. I'm really proud of this system. Although I will say, it's the one I'm most willing to tweak further too. I'll see how I feel about it in a few months, maybe.

## Hero section: the final result

And using everything we built, this is how the hero section turned out:

<figure>
  <img src="/blog/post_3/image_17.webp" alt="The final hero section: a white background filled with ASCII characters outlining glossy blobs, with dark glitch-like clumps along the edges, my name in the center and the text 'Design Engineer' below it">
  <figcaption>The final hero section.</figcaption>
</figure>

There's a few reasons why I decided to add those speckles of darkness:

- Main one was that the website was just a little too gray, especially compared to my hand design.
- The gradients in the back especially looked a little bit too boring on their own since they all just used the same 2 characters.
- But I also didn't want to amp up the darkness overall because it would just conflict with the text on the center.

So the approach that worked best was **these small glitch like clumps** along the edges, that gave it this look of "broken down" code and vintage games like pacman. Which actually get covered up by the spheres believe it or not.

The original drabness especially was very noticeable anytime the photos/videos got compressed. But now I can be assured that at least some amount of detail will stay on screen even if I upload it to twitter or something.

It's insane how far we've come from this:

<figure>
  <img src="/blog/post_3/image_18.webp" alt="The previous hero section: a white background covered in a grid of ASCII symbols, with my name in the center and the text 'Design Engineer' below it">
  <figcaption>The previous hero section.</figcaption>
</figure>

More than a complete reinvention, it feels more like a pokemon evolution. It takes what was already there, and cranks it up to a 100. Now the website feels more like a WHOLE, and not a collection of different somewhat related animations.

If you can take any lesson from this. Maybe it's that: **you don't need to be afraid to revisit and improve old ideas**. In fact, sometimes, an idea can gain so much more depth and life just by letting it sit, and revisiting it once you haven't thought about it in a while.

Hell, who knows? Maybe in a few months/years I will go down the same journey, and get completely bored of this website. It's just a matter of being open to change and excited to work.