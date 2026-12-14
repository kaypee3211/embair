#include <stdint.h>
#include "task1.h"
int add_to_buffer(ringBuffer *c, uint8_t data) {
	int next_head = (c->head +1) % c->maxlen;

	if (next_head == c->tail) {
			return -1;
	};
	c->buffer[c->head] = data;
	c->head=next_head;
	return 0;

};



int task1(void)
{
    /* Loop forever */

	RCC->CR |= (1U<<0);
	while(!(RCC->CR & (1U << 1)));
	RCC->CFGR &= ~(3U<<0);
	//WILL BE USING RCC->APB2ENR

	RCC->AHB1ENR |= RCC_AHB1ENR_DMA2EN; //DMA ON
	RCC->APB2ENR |= RCC_APB2ENR_USART1EN;

	RCC->AHB1ENR |= RCC_AHB1ENR_GPIO0EN; //ENABLE GPIO0
	GPIOA->MODDER &= ~(3U << 20);
	GPIOA->MODDER |= (2U << 20); //10 - ALTERNATIVE FUNCTION


	//ALT FUNCTION REGISTER
	GPIOA->AFR[1] &= ~(0xFU << 8);
	GPIOA->AFR[1] |=  (7U << 8);

	USART1->BRR = 139U;
	USART1->CR3 |= USART_CR3_DMAR;
	USART1->CR1 |= USART_CR1_RE | USART_CR1_IDLEIE | USART_CR1_UE;
}
