import { Directive, ElementRef, AfterViewInit, Renderer2 } from '@angular/core';

@Directive({
  standalone: true,
  selector: '[appAnimate]'
})
export class AnimateDirective implements AfterViewInit {
  constructor(private el: ElementRef, private renderer: Renderer2) {}

  ngAfterViewInit(): void {
    const node = this.el.nativeElement as HTMLElement;
    // initial state
    this.renderer.addClass(node, 'opacity-0');
    this.renderer.addClass(node, 'translate-y-3');
    this.renderer.addClass(node, 'transform');
    this.renderer.addClass(node, 'transition');
    this.renderer.addClass(node, 'duration-500');
    this.renderer.addClass(node, 'ease-out');

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          this.renderer.removeClass(node, 'opacity-0');
          this.renderer.removeClass(node, 'translate-y-3');
          this.renderer.addClass(node, 'opacity-100');
          this.renderer.addClass(node, 'translate-y-0');
          observer.unobserve(node);
        }
      });
    }, { threshold: 0.1 });

    observer.observe(node);
  }
}
