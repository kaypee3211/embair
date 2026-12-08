
#include <stdint.h>
#include "stm32f4xx.h"
#if !defined(__SOFT_FP__) && defined(__ARM_FP)
  #warning "FPU is not initialized, but the project is compiling for an FPU. Please initialize the FPU before use."
#endif
int main(void) {
	//TURN ON PPL
	RCC->CR |= (2U<24);


	while(!(RCC->CR & (1U<<24)));

	//PPL WILL RUN THE PROCESSOR
	RCC->CFGR |= (1U<<1);




}


