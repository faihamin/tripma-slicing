<template>
  <section class="testimonials">
    <h2 class="testimonials__title">What <span>Tripma</span> users are saying</h2>

    <div class="testimonials__grid">
      <div class="testimonial">
        <div class="testimonial__user">
          <div class="testimonial__avatar testimonial__avatar--yifei"></div>
          <div>
            <strong>Yifei Chen</strong>
            <p>Seoul, South Korea | April 2019</p>
          </div>
        </div>
        <div class="testimonial__stars">★★★★★</div>
        <p class="testimonial__text">What a great experience using Tripma! I booked all of my flights for my gap year through Tripma and never had any issues. When I had to cancel a flight because of an emergency, Tripma support helped me <a href="#">read more...</a></p>
      </div>

      <div class="testimonial">
        <div class="testimonial__user">
          <div class="testimonial__avatar testimonial__avatar--kaori"></div>
          <div>
            <strong>Kaori Yamaguchi</strong>
            <p>Honolulu, Hawaii | February 2017</p>
          </div>
        </div>
        <div class="testimonial__stars">★★★★★</div>
        <p class="testimonial__text">My family and I visit Hawaii every year, and we usually book our flights using other services. Tripma was recommended to us by a long time friend, and I'm so glad we tried it out! The process was easy and <a href="#">read more...</a></p>
      </div>

      <div class="testimonial">
        <div class="testimonial__user">
          <div class="testimonial__avatar testimonial__avatar--anthony"></div>
          <div>
            <strong>Anthony Lewis</strong>
            <p>Berlin, Germany | April 2019</p>
          </div>
        </div>
        <div class="testimonial__stars">★★★★★</div>
        <p class="testimonial__text">When I was looking to book my flight to Berlin from LAX, Tripma had the best browsing experience so I figured I'd give it a try. It was my first time using Tripma, but I'd definitely recommend it to a friend and use it for <a href="#">read more...</a></p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.testimonials {
  padding: 3rem 5%;
}

.testimonials__title {
  text-align: center;
  font-size: 1.25rem;
  font-weight: 600;
  margin-bottom: 2rem;
  color: var(--color-text);
}

.testimonials__title span {
  color: var(--color-primary);
}

.testimonials__grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
}

.testimonial__user {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
}

.testimonial__avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-size: cover;
  background-position: center;
  background-color: #d9dbe9;
  flex-shrink: 0;
}

.testimonial__avatar--yifei { background-image: url('/images/avatar/avatar-yifei.webp'); }
.testimonial__avatar--kaori { background-image: url('/images/avatar/avatar-kaori.webp'); }
.testimonial__avatar--anthony { background-image: url('/images/avatar/avatar-anthony.webp'); }

.testimonial__user strong {
  font-size: 0.85rem;
  color: var(--color-text);
}

.testimonial__user p {
  font-size: 0.7rem;
  color: var(--color-muted);
}

.testimonial__stars {
  color: var(--color-primary);
  font-size: 0.85rem;
  margin-bottom: 8px;
}

.testimonial__text {
  font-size: 0.8rem;
  color: var(--color-text);
  line-height: 1.6;
}

.testimonial__text a {
  color: var(--color-primary);
  text-decoration: none;
}
</style>
